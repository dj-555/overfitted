import { NextResponse } from 'next/server';
import { CASINO_CARDS, SEED_EXHIBITS } from '@/lib/catalog';
import { getHistoryEventsForYear, searchHistoryEvents } from '@/lib/history';

export interface TourStop {
  label: string;
  year?: number;
  wing?: 'explorer' | 'ocean';
}

interface CuratorRequest {
  mode?: 'bluff' | 'tour' | 'qa' | 'narrate';
  year?: number;
  cardId?: string;
  question?: string;
  history?: Array<{ role: 'ai' | 'user'; text: string }>;
}

const DEFAULT_TOUR_STOPS: TourStop[] = [
  { label: '2010 · Cellule Synthétique', year: 2010 },
  { label: '2018 · Namib (Aile II)', wing: 'explorer' },
  { label: '2020 · Surfrider (Aile III)', wing: 'ocean' },
  { label: '2022 · James Webb', year: 2022 },
  { label: '2038 · Fusion Tokamak', year: 2038 },
];

function extractSuggestedStops(text: string, activeYear: number): TourStop[] {
  const q = text.toLowerCase();
  const stops: TourStop[] = [];
  if (/namib|lévin|levin|désert|desert/i.test(q)) {
    stops.push({ label: 'Aile II · Namib 2018', wing: 'explorer' });
  }
  if (/surfrider|océan|ocean|mer|littoral/i.test(q)) {
    stops.push({ label: 'Aile III · Surfrider 2020', wing: 'ocean' });
  }
  if (/casino|2046|vip|roulette/i.test(q)) {
    stops.push({ label: 'Terre-2046 (VIP)', year: 2046 });
  }
  const yearMatches = q.match(/\b(20(?:0[6-9]|[1-3][0-9]|4[0-6]))\b/g) ?? [];
  for (const ym of yearMatches) {
    const yr = Number(ym);
    if (!stops.some((s) => s.year === yr)) {
      stops.push({ label: `Visiter Terre-${yr}`, year: yr });
    }
  }
  if (stops.length === 0 && /anomalie|glitch|matrice|bug/i.test(q)) {
    stops.push(
      { label: '2018 · Aile Namib', wing: 'explorer' },
      { label: '2026 · Point d’Ancrage', year: 2026 },
      { label: '2035 · Dessalement', year: 2035 }
    );
  }
  if (stops.length === 0) {
    stops.push({ label: `Explorer Terre-${activeYear}`, year: activeYear });
  }
  return stops.slice(0, 4);
}

function buildLocalFallback(body: CuratorRequest): { reply: string; stops: TourStop[] } {
  const yr = body.year ?? 2026;

  if (body.mode === 'narrate') {
    return {
      reply: `Bienvenue dans la galerie temporelle de ${yr}. ${
        body.question
          ? body.question.slice(0, 220)
          : 'Observez les archives authentiques exposées sur ces murs.'
      }`,
      stops: [],
    };
  }

  if (body.mode === 'bluff') {
    const card = CASINO_CARDS.find((c) => c.id === body.cardId);
    if (card) {
      return {
        reply: `Archive ${card.year} : « ${card.pitch} » — Mon capteur temporel détecte une signature plausible… ou est-ce un mirage de Gargantua ? À vous de trancher !`,
        stops: [{ label: `Vérifier en ${card.year}`, year: card.year }],
      };
    }
    return {
      reply:
        'Cette carte provient des confins de 2046. Observez bien les détails techniques avant de miser !',
      stops: [],
    };
  }

  if (body.mode === 'tour') {
    return {
      reply:
        "Voici mon parcours VIP en 5 étapes : commencez par la biologie synthétique en 2010, traversez le désert du Namib en 2018 (Aile II) et l'océan Surfrider en 2020 (Aile III), admirez le télescope James Webb en 2022, puis projetez-vous vers la fusion Tokamak-IX en 2038. Cliquez sur une étape ci-dessous pour vous y téléporter !",
      stops: DEFAULT_TOUR_STOPS,
    };
  }

  const q = body.question ?? '';
  const searchHits = q ? searchHistoryEvents(q).slice(0, 2) : [];
  if (searchHits.length > 0) {
    const summary = searchHits
      .map((e) => `[${e.id}] (${e.year}) ${e.title} : ${e.hook}`)
      .join(' ');
    return {
      reply: `${summary} Cliquez sur une destination ci-dessous pour entrer directement dans la salle correspondante.`,
      stops: searchHits.map((e) => ({ label: `${e.year} · ${e.title.slice(0, 24)}`, year: e.year })),
    };
  }

  const events = getHistoryEventsForYear(yr);
  if (events.length > 0) {
    const summary = events
      .map((e) => `[${e.id}] ${e.title} (${e.sources[0]?.name ?? 'Archive'})`)
      .join(' · ');
    return {
      reply: `En ${yr}, trois repères majeurs figurent dans nos archives : ${summary}.`,
      stops: extractSuggestedStops(q, yr),
    };
  }

  const ex = SEED_EXHIBITS.find((e) => e.year === yr);
  if (ex) {
    return {
      reply: `En ${yr}, l'humanité franchit un cap avec « ${ex.title} » : ${ex.summary}`,
      stops: [{ label: `Visiter ${yr}`, year: yr }],
    };
  }
  return {
    reply: `Secteur ${yr} stabilisé. Explorez les tableaux muraux ou utilisez le Casino 3D pour déverrouiller 2046.`,
    stops: [{ label: `Visiter ${yr}`, year: yr }],
  };
}

export async function POST(request: Request) {
  let body: CuratorRequest = {};
  try {
    body = (await request.json()) as CuratorRequest;
  } catch {
    return NextResponse.json({ ...buildLocalFallback({}), source: 'local-fallback' });
  }

  const fallback = buildLocalFallback(body);
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ...fallback, source: 'local-fallback' });
  }

  const activeYear = body.year ?? 2026;
  const yrContext = getHistoryEventsForYear(activeYear)
    .map(
      (e) =>
        `- [${e.id}] (${e.kind}) ${e.title}: ${e.hook} | Sources: ${e.sources
          .map((s) => s.name)
          .join(', ')}`
    )
    .join('\n');

  const queryHits =
    body.question && body.mode === 'qa'
      ? searchHistoryEvents(body.question)
          .slice(0, 3)
          .map((e) => `- [${e.id}] (${e.year}) ${e.title}: ${e.hook}`)
          .join('\n')
      : '';

  const systemPrompt =
    "Tu es Prof. Chronos, le guide-conférencier chaleureux du ChronoMusée 2046. Réponds en français (3 phrases max), de manière vivante et interactive, uniquement à partir des archives fournies en citant leur id [ex: 2020-covid-mrna] et leur source. Si une info manque, dis-le honnêtement.";

  const userPrompt =
    body.mode === 'bluff'
      ? `Présente de manière convaincante (sans révéler si c'est vrai ou faux) cette carte mystère : ${
          CASINO_CARDS.find((c) => c.id === body.cardId)?.title ?? 'Invention 2046'
        }`
      : body.mode === 'narrate'
        ? `Rédige un court script d'audioguide muséal chaleureux (2 phrases max) pour ${activeYear} : ${
            body.question ?? 'Archive majeure'
          }.\nArchives:\n${yrContext}`
        : body.mode === 'tour'
          ? 'Propose une visite guidée enthousiaste reliant 2010 (biologie synthétique), 2018 (Aile II Namib), 2020 (Aile III Surfrider), 2022 (James Webb) et 2038 (Fusion Tokamak).'
          : `Année active: ${activeYear}.\nArchives de l'année:\n${yrContext}${
              queryHits ? `\nRésultats pertinents dans le musée:\n${queryHits}` : ''
            }\n\nQuestion du visiteur: ${body.question ?? 'Que voir ici ?'}`;

  const historyMsgs = (body.history ?? []).slice(-4).map((m) => ({
    role: m.role === 'ai' ? ('assistant' as const) : ('user' as const),
    content: m.text,
  }));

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
          ...historyMsgs,
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 220,
        temperature: 0.65,
      }),
      signal: AbortSignal.timeout(4800),
    });

    if (!res.ok) {
      return NextResponse.json({ ...fallback, source: 'local-fallback' });
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return NextResponse.json({ ...fallback, source: 'local-fallback' });
    }

    const stops =
      body.mode === 'tour'
        ? DEFAULT_TOUR_STOPS
        : body.mode === 'qa'
          ? extractSuggestedStops(`${body.question ?? ''} ${reply}`, activeYear)
          : [];

    return NextResponse.json({ reply, stops, source: 'groq' });
  } catch {
    return NextResponse.json({ ...fallback, source: 'local-fallback' });
  }
}
