import { NextResponse } from 'next/server';
import { CASINO_CARDS, SEED_EXHIBITS } from '@/lib/catalog';
import { getHistoryEventsForYear } from '@/lib/history';

interface CuratorRequest {
  mode?: 'bluff' | 'tour' | 'qa' | 'narrate';
  year?: number;
  cardId?: string;
  question?: string;
}

function buildLocalFallback(body: CuratorRequest): string {
  if (body.mode === 'narrate') {
    const yr = body.year ?? 2026;
    return `Bienvenue dans la galerie temporelle de ${yr}. ${
      body.question ? body.question.slice(0, 220) : 'Observez les archives authentiques exposées sur ces murs.'
    }`;
  }
  if (body.mode === 'bluff') {
    const card = CASINO_CARDS.find((c) => c.id === body.cardId);
    if (card) {
      return `Archive ${card.year} : « ${card.pitch} » — Mon capteur temporel détecte une signature plausible… ou est-ce un mirage de Gargantua ? À vous de trancher !`;
    }
    return 'Cette carte provient des confins de 2046. Observez bien les détails techniques avant de miser !';
  }

  if (body.mode === 'tour') {
    return 'Parcours recommandé : 1) Aube Numérique en 2010 (Foldit) → 2) Aile II Explorateurs (Namib 2018) → 3) Aile III Océan (Surfrider 2020) → 4) Fusion Tokamak-IX en 2038 → 5) Débloquez 2046 au Casino !';
  }

  const yr = body.year ?? 2026;
  const events = getHistoryEventsForYear(yr);
  if (events.length > 0) {
    const summary = events.map((e) => `[${e.id}] ${e.title} (${e.sources[0]?.name ?? 'Archive'})`).join(' · ');
    return `En ${yr}, trois repères majeurs figurent dans nos archives : ${summary}.`;
  }
  const ex = SEED_EXHIBITS.find((e) => e.year === yr);
  if (ex) {
    return `En ${yr}, l'humanité franchit un cap avec « ${ex.title} » : ${ex.summary}`;
  }
  return `Secteur ${yr} stabilisé. Explorez les artefacts flottants ou utilisez le Casino des Époques pour déverrouiller 2046.`;
}

export async function POST(request: Request) {
  let body: CuratorRequest = {};
  try {
    body = (await request.json()) as CuratorRequest;
  } catch {
    return NextResponse.json({ reply: buildLocalFallback({}), source: 'local-fallback' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: buildLocalFallback(body), source: 'local-fallback' });
  }

  const yrContext = getHistoryEventsForYear(body.year ?? 2026)
    .map((e) => `- [${e.id}] (${e.kind}) ${e.title}: ${e.hook} | Sources: ${e.sources.map((s) => s.name).join(', ')}`)
    .join('\n');

  const systemPrompt =
    "Tu es Prof. Chronos, Conservateur du ChronoMusée 2046. Réponds en français (max 3 phrases), uniquement à partir des événements fournis ci-dessous en citant leur id [ex: 2020-covid-mrna] et leur source. Si l'information ne figure pas dans les archives fournies, dis-le clairement sans inventer.";

  const userPrompt =
    body.mode === 'bluff'
      ? `Présente de manière convaincante (sans révéler si c'est vrai ou faux) cette carte mystère : ${
          CASINO_CARDS.find((c) => c.id === body.cardId)?.title ?? 'Invention 2046'
        }`
      : body.mode === 'narrate'
        ? `Rédige un court script d'audioguide muséal chaleureux (2 phrases max) pour ${body.year ?? 2026} : ${body.question ?? 'Archive majeure'}.\nArchives:\n${yrContext}`
        : body.mode === 'tour'
          ? 'Propose un itinéraire guidé rapide reliant 2010, Aile II Namib 2018, Aile III Surfrider 2020 et 2038.'
          : `Année active: ${body.year ?? 2026}.\nArchives de l'année:\n${yrContext}\n\nQuestion du visiteur: ${body.question ?? 'Que voir ici ?'}`;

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
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 180,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      return NextResponse.json({ reply: buildLocalFallback(body), source: 'local-fallback' });
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return NextResponse.json({ reply: buildLocalFallback(body), source: 'local-fallback' });
    }

    return NextResponse.json({ reply, source: 'groq' });
  } catch {
    return NextResponse.json({ reply: buildLocalFallback(body), source: 'local-fallback' });
  }
}
