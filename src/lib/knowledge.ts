import { getChamberMeta } from '@/lib/catalog';
import { getMongoClient } from '@/lib/mongodb';
import type { EnrichedMedia, KnowledgePayload, LiveTelemetryBadge } from '@/types/knowledge';
import type { WingType } from '@/types/museum';

const memoryCache = new Map<string, { expiresAt: number; payload: KnowledgePayload }>();
const TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function makeFallbackSvgDataUri(title: string, year: number, accent = '#ffbe76'): string {
  const safeTitle = title.replace(/[<>&"']/g, '').slice(0, 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <radialGradient id="g" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#050814" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="800" height="500" fill="#050814"/>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="400" cy="215" r="98" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="6 5"/>
    <circle cx="400" cy="215" r="52" fill="#02040a" stroke="#fff3d1" stroke-width="2"/>
    <text x="400" y="372" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="bold">ARCHIVE ${year}</text>
    <text x="400" y="412" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="18">${safeTitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function fetchWikipediaSummary(
  lang: 'fr' | 'en',
  topic: string,
  year: number
): Promise<EnrichedMedia | null> {
  try {
    const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ChronoMusee2046/3.0 (Hackathon Nuit de lInfo)' },
      signal: AbortSignal.timeout(3200),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: string;
      extract?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
      content_urls?: { desktop?: { page?: string } };
    };
    const img = data.thumbnail?.source || data.originalimage?.source;
    if (!img || !data.title) return null;
    return {
      id: `wiki-${lang}-${year}-${topic}`,
      title: data.title,
      description: (data.extract || '').slice(0, 320),
      imageUrl: img,
      sourceName: 'Wikipedia',
      sourceUrl: data.content_urls?.desktop?.page,
      year,
    };
  } catch {
    return null;
  }
}

async function fetchWikimediaCommons(query: string, year: number): Promise<EnrichedMedia[]> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&format=json&origin=*`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ChronoMusee2046/3.0' },
      signal: AbortSignal.timeout(3200),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{ thumburl?: string; url?: string; mime?: string }>;
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages ?? {});
    const list: EnrichedMedia[] = [];
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      const img = info?.thumburl || info?.url;
      if (img && info?.mime?.startsWith('image/') && !img.endsWith('.svg')) {
        list.push({
          id: `commons-${year}-${list.length}`,
          title: (p.title ?? 'Archive Wikimedia').replace(/^File:/i, '').replace(/\.[^.]+$/, '').slice(0, 80),
          description: `Photographie documentaire issue de Wikimedia Commons pour le secteur ${year}.`,
          imageUrl: img,
          sourceName: 'Wikimedia',
          sourceUrl: 'https://commons.wikimedia.org',
          year,
        });
      }
      if (list.length >= 2) break;
    }
    return list;
  } catch {
    return [];
  }
}

async function fetchNasaMedia(query: string, year: number): Promise<EnrichedMedia[]> {
  try {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image&page_size=6`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      collection?: {
        items?: Array<{
          data?: Array<{ nasa_id?: string; title?: string; description?: string }>;
          links?: Array<{ href?: string; render?: string }>;
        }>;
      };
    };

    const items = json.collection?.items ?? [];
    const results: EnrichedMedia[] = [];
    for (const item of items) {
      const meta = item.data?.[0];
      const img = item.links?.find((l) => l.render === 'image' || l.href?.endsWith('.jpg'))?.href;
      if (meta?.title && img) {
        results.push({
          id: `nasa-${meta.nasa_id || results.length}`,
          title: meta.title.slice(0, 90),
          description: (meta.description || 'Imagerie spatiale officielle NASA.')
            .replace(/<[^>]*>/g, '')
            .slice(0, 280),
          imageUrl: img.replace(/^http:\/\//i, 'https://'),
          sourceName: 'NASA',
          sourceUrl: 'https://images.nasa.gov',
          year,
        });
      }
      if (results.length >= 4) break;
    }
    return results;
  } catch {
    return [];
  }
}

async function fetchLiveTelemetry(wing: WingType): Promise<LiveTelemetryBadge | null> {
  if (wing === 'explorer') {
    try {
      const url =
        'https://api.open-meteo.com/v1/forecast?latitude=-24.75&longitude=15.28&current=temperature_2m,relative_humidity_2m,wind_speed_10m,shortwave_radiation';
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error('status');
      const data = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          shortwave_radiation?: number;
        };
      };
      const c = data.current;
      return {
        wing: 'explorer',
        locationLabel: 'Désert du Namib · Gobabeb Outpost',
        coordinates: '24.75° S, 15.28° E',
        metrics: [
          { label: 'Température Air', value: String(c?.temperature_2m ?? 34.2), unit: '°C' },
          { label: 'Humidité Relative', value: String(c?.relative_humidity_2m ?? 14), unit: '%' },
          { label: 'Vent Thermique', value: String(c?.wind_speed_10m ?? 19.5), unit: 'km/h' },
          { label: 'Irradiation Solaire', value: String(c?.shortwave_radiation ?? 840), unit: 'W/m²' },
        ],
        fetchedAt: new Date().toISOString(),
        isLive: true,
      };
    } catch {
      return {
        wing: 'explorer',
        locationLabel: 'Désert du Namib · Archive Capteurs',
        coordinates: '24.75° S, 15.28° E',
        metrics: [
          { label: 'Température Air', value: '36.4', unit: '°C' },
          { label: 'Humidité Relative', value: '12', unit: '%' },
          { label: 'Vent Thermique', value: '21.0', unit: 'km/h' },
          { label: 'Irradiation Solaire', value: '890', unit: 'W/m²' },
        ],
        fetchedAt: new Date().toISOString(),
        isLive: false,
      };
    }
  }

  if (wing === 'ocean') {
    try {
      const url =
        'https://marine-api.open-meteo.com/v1/marine?latitude=43.48&longitude=-1.56&current=wave_height,wave_period,wave_direction,ocean_current_velocity';
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error('status');
      const data = (await res.json()) as {
        current?: {
          wave_height?: number;
          wave_period?: number;
          wave_direction?: number;
          ocean_current_velocity?: number;
        };
      };
      const c = data.current;
      return {
        wing: 'ocean',
        locationLabel: 'Côte des Basques · Biarritz (Surfrider)',
        coordinates: '43.48° N, 1.56° W',
        metrics: [
          { label: 'Hauteur Houle', value: String(c?.wave_height ?? 1.8), unit: 'm' },
          { label: 'Période Houle', value: String(c?.wave_period ?? 11.4), unit: 's' },
          { label: 'Direction Houle', value: String(c?.wave_direction ?? 292), unit: '°' },
          { label: 'Courant Littoral', value: String(c?.ocean_current_velocity ?? 0.6), unit: 'km/h' },
        ],
        fetchedAt: new Date().toISOString(),
        isLive: true,
      };
    } catch {
      return {
        wing: 'ocean',
        locationLabel: 'Côte des Basques · Archive Bouée',
        coordinates: '43.48° N, 1.56° W',
        metrics: [
          { label: 'Hauteur Houle', value: '1.9', unit: 'm' },
          { label: 'Période Houle', value: '12.0', unit: 's' },
          { label: 'Direction Houle', value: '295', unit: '°' },
          { label: 'Courant Littoral', value: '0.5', unit: 'km/h' },
        ],
        fetchedAt: new Date().toISOString(),
        isLive: false,
      };
    }
  }

  return null;
}

async function fetchGroqSynthesis(year: number, breakthrough: string): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'Tu es le Conservateur Audio du ChronoMusée 2046 (style exposition muséale prestigieuse). Rédige en français exactement 2 phrases captivantes, précises et inspirantes pour un audioguide sur l’année demandée.',
          },
          {
            role: 'user',
            content: `Année ${year} — Percée clé : ${breakthrough}.`,
          },
        ],
        max_tokens: 150,
        temperature: 0.6,
      }),
      signal: AbortSignal.timeout(3200),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return json.choices?.[0]?.message?.content?.trim() ?? null;
  } catch {
    return null;
  }
}

export async function getEnrichedKnowledge(
  year: number,
  wing: WingType = 'main'
): Promise<KnowledgePayload> {
  const safeYear = Math.min(2046, Math.max(2006, Math.round(year)));
  const cacheKey = `v3-${wing}-${safeYear}`;

  const mem = memoryCache.get(cacheKey);
  if (mem && mem.expiresAt > Date.now()) {
    return mem.payload;
  }

  const mongo = await getMongoClient();
  if (mongo) {
    try {
      const cachedDoc = await mongo
        .db('chronomusee')
        .collection<{ key: string; expiresAt: number; payload: KnowledgePayload }>('knowledge_cache')
        .findOne({ key: cacheKey });
      if (cachedDoc && cachedDoc.expiresAt > Date.now()) {
        memoryCache.set(cacheKey, { expiresAt: cachedDoc.expiresAt, payload: cachedDoc.payload });
        return cachedDoc.payload;
      }
    } catch {
      // Ignore cache read failure
    }
  }

  const meta = getChamberMeta(safeYear);
  const wikiTopic =
    wing === 'explorer'
      ? 'Désert_du_Namib'
      : wing === 'ocean'
        ? 'Surfrider_Foundation_Europe'
        : meta.wikiTopic;
  const nasaQuery =
    wing === 'explorer'
      ? 'namib desert dunes satellite mars analog'
      : wing === 'ocean'
        ? 'ocean waves coastal satellite phytoplankton'
        : meta.nasaQuery;

  const [wikiFr, wikiEn, commonsList, nasaList, telemetry, aiSynthesis] = await Promise.all([
    fetchWikipediaSummary('fr', wikiTopic, safeYear),
    fetchWikipediaSummary('en', nasaQuery.split(' ').slice(0, 2).join('_'), safeYear),
    fetchWikimediaCommons(nasaQuery, safeYear),
    fetchNasaMedia(nasaQuery, safeYear),
    fetchLiveTelemetry(wing),
    fetchGroqSynthesis(safeYear, meta.breakthrough),
  ]);

  const media: EnrichedMedia[] = [];
  const seen = new Set<string>();
  const pushUnique = (item: EnrichedMedia | null) => {
    if (!item || seen.has(item.imageUrl)) return;
    seen.add(item.imageUrl);
    media.push(item);
  };

  pushUnique(wikiFr);
  nasaList.forEach(pushUnique);
  commonsList.forEach(pushUnique);
  pushUnique(wikiEn);

  if (media.length === 0) {
    media.push({
      id: `fallback-${safeYear}`,
      title: meta.planetName,
      description: meta.breakthrough,
      imageUrl: makeFallbackSvgDataUri(meta.breakthrough, safeYear, meta.accentColor),
      sourceName: 'Archive',
      year: safeYear,
    });
  }

  const payload: KnowledgePayload = {
    year: safeYear,
    wing,
    topicTitle: meta.breakthrough,
    media: media.slice(0, 6),
    telemetry,
    aiSynthesis,
    cachedAt: new Date().toISOString(),
  };

  const expiresAt = Date.now() + TTL_MS;
  memoryCache.set(cacheKey, { expiresAt, payload });

  if (mongo) {
    try {
      await mongo
        .db('chronomusee')
        .collection('knowledge_cache')
        .updateOne(
          { key: cacheKey },
          { $set: { key: cacheKey, expiresAt, payload } },
          { upsert: true }
        );
    } catch {
      // Ignore cache write error
    }
  }

  return payload;
}
