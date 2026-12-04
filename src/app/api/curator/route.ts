import { NextResponse } from 'next/server';
import { CASINO_CARDS, SEED_EXHIBITS } from '@/lib/catalog';
import {
  getHistoryEventsForYear,
  HISTORY_CATEGORY_LABELS,
  searchHistoryEvents,
} from '@/lib/history';

export interface TourStop {
  label: string;
  year?: number;
  wing?: 'explorer' | 'ocean';
  slot?: 1 | 2 | 3;
}

interface CuratorRequest {
  mode?: 'bluff' | 'tour' | 'qa' | 'narrate';
  year?: number;
  cardId?: string;
  question?: string;
  history?: Array<{ role: 'ai' | 'user'; text: string }>;
}

interface CuratorResponsePayload {
  reply: string;
  stops: TourStop[];
  followUpChips: string[];
  source: 'groq' | 'trained-curator';
}

const DEFAULT_TOUR_STOPS: TourStop[] = [
  { label: '2010 · Cellule Synthétique', year: 2010, slot: 1 },
  { label: '2018 · Namib (Aile II)', wing: 'explorer' },
  { label: '2020 · Surfrider (Aile III)', wing: 'ocean' },
  { label: '2022 · James Webb', year: 2022, slot: 1 },
  { label: '2038 · Fusion Tokamak', year: 2038, slot: 1 },
];

interface ParsedIntent {
  requestedYear: number | null;
  requestedWing: 'explorer' | 'ocean' | null;
  isTour: boolean;
  isAnomalyQuery: boolean;
  isCasinoQuery: boolean;
  isGreeting: boolean;
}

function parseVisitorIntent(question: string, mode?: string): ParsedIntent {
  const q = question.toLowerCase().trim();
  const yearMatch = q.match(/\b(20(?:0[6-9]|[1-3][0-9]|4[0-6]))\b/);
  const requestedYear = yearMatch ? Number(yearMatch[1]) : null;

  let requestedWing: 'explorer' | 'ocean' | null = null;
  if (/namib|lévin|levin|désert|desert|aile\s*(2|ii)\b/i.test(q)) {
    requestedWing = 'explorer';
  } else if (/surfrider|océan|ocean|surf|littoral|aile\s*(3|iii)\b/i.test(q)) {
    requestedWing = 'ocean';
  }

  const isTour =
    mode === 'tour' ||
    /\b(visite|viste|tour|parcours|guider|guide|guidée|guidee|itinéraire|montre|aller|vers)\b/i.test(
      q
    );
  const isAnomalyQuery = /\b(anomalie|anomalies|glitch|bug|matrice|erreur|caché)\b/i.test(q);
  const isCasinoQuery = /\b(casino|roulette|2046|vip|débloquer|jeton|bluff)\b/i.test(q);
  const isGreeting =
    /^(bonjour|salut|hello|hi|coucou|bonsoir|qui es|qui êtes|tu es qui)/i.test(q);

  return {
    requestedYear,
    requestedWing,
    isTour,
    isAnomalyQuery,
    isCasinoQuery,
    isGreeting,
  };
}

function buildYearTourResponse(yr: number): CuratorResponsePayload {
  const events = getHistoryEventsForYear(yr);
  if (events.length >= 3) {
    const [e1, e2, e3] = events;
    const eraNote =
      yr <= 2026
        ? `Bienvenue en ${yr} !`
        : `Projetons-nous en ${yr}, dans l'horizon prospectif du musée !`;
    return {
      reply: `${eraNote} Je vous propose une visite guidée en trois étapes : nous commençons en ${HISTORY_CATEGORY_LABELS[e1.category]} avec « ${e1.title} », poursuivons en ${HISTORY_CATEGORY_LABELS[e2.category]} avec « ${e2.title} », et terminons en ${HISTORY_CATEGORY_LABELS[e3.category]} avec « ${e3.title} ». Cliquez sur une étape ci-dessous pour vous y téléporter !`,
      stops: events.map((e) => ({
        label: `0${e.slot} · ${e.title.slice(0, 26)}`,
        year: yr,
        slot: e.slot,
      })),
      followUpChips: [
        `Anecdote sur ${yr}`,
        yr < 2046 ? `Visite guidée vers ${yr + 1}` : `Visite guidée vers 2006`,
        'Où sont les 3 anomalies ?',
      ],
      source: 'trained-curator',
    };
  }
  return {
    reply: `Embarquons pour ${yr} ! Cliquez ci-dessous pour entrer directement dans la galerie de cette année.`,
    stops: [{ label: `Visiter Terre-${yr}`, year: yr }],
    followUpChips: ['Parcours complet du musée', 'Aller en 2022'],
    source: 'trained-curator',
  };
}

function buildTrainedResponse(body: CuratorRequest): CuratorResponsePayload {
  const activeYear = body.year ?? 2026;
  const q = (body.question ?? '').trim();
  const intent = parseVisitorIntent(q, body.mode);

  if (body.mode === 'narrate') {
    return {
      reply: `Bienvenue dans la galerie de ${activeYear}. ${
        q ? q.slice(0, 220) : 'Observez les archives authentiques exposées sur ces murs.'
      }`,
      stops: [],
      followUpChips: [],
      source: 'trained-curator',
    };
  }

  if (body.mode === 'bluff') {
    const card = CASINO_CARDS.find((c) => c.id === body.cardId);
    if (card) {
      return {
        reply: `Archive ${card.year} : « ${card.pitch} » — Mon capteur temporel hésite : s'agit-il d'une vraie percée ou d'un mirage de Gargantua ? À vous de trancher !`,
        stops: [{ label: `Vérifier en ${card.year}`, year: card.year }],
        followUpChips: [],
        source: 'trained-curator',
      };
    }
    return {
      reply: 'Cette carte vient des confins de 2046. Observez les indices techniques avant de miser !',
      stops: [],
      followUpChips: [],
      source: 'trained-curator',
    };
  }

  // 1. Wing-specific requests (Namib / Surfrider)
  if (intent.requestedWing === 'explorer') {
    return {
      reply:
        "Cap sur l'Aile II — Désert du Namib (2018) ! Vous y découvrirez l'expédition en autonomie de Stéphane Lévin, la capsule de survie et le compagnon robotique QrX16 avec sa télémétrie météo en direct.",
      stops: [{ label: 'Entrer Aile II · Namib', wing: 'explorer' }],
      followUpChips: ['Visite guidée vers 2018', 'Aller en Aile III Surfrider'],
      source: 'trained-curator',
    };
  }
  if (intent.requestedWing === 'ocean') {
    return {
      reply:
        "Direction l'Aile III — Océan & Surfrider Foundation (2020) ! Les surfeurs y deviennent des sentinelles du littoral grâce aux données marines en direct et au journal citoyen pair à pair.",
      stops: [{ label: 'Entrer Aile III · Surfrider', wing: 'ocean' }],
      followUpChips: ['Parle-moi du Covid-19 en 2020', 'Visite guidée vers 2020'],
      source: 'trained-curator',
    };
  }

  // 2. Specific Year requested in user's message (ALWAYS overrides activeYear!)
  if (intent.requestedYear) {
    if (intent.isTour || q.length < 28) {
      return buildYearTourResponse(intent.requestedYear);
    }
    const events = getHistoryEventsForYear(intent.requestedYear);
    if (events.length > 0) {
      const top = events[0];
      return {
        reply: `En ${intent.requestedYear}, l'un des moments marquants est « ${top.title} » : ${top.hook} Le saviez-vous ? ${top.didYouKnow}`,
        stops: events.map((e) => ({
          label: `0${e.slot} · ${e.title.slice(0, 25)}`,
          year: intent.requestedYear!,
          slot: e.slot,
        })),
        followUpChips: [
          `Visite guidée vers ${intent.requestedYear}`,
          intent.requestedYear < 2046 ? `Et en ${intent.requestedYear + 1} ?` : 'Aller en 2006',
        ],
        source: 'trained-curator',
      };
    }
  }

  // 3. Global Tour (no specific year mentioned)
  if (intent.isTour) {
    return {
      reply:
        "Avec plaisir ! Voici mon itinéraire royal à travers le ChronoMusée : démarrez avec la biologie synthétique en 2010, explorez le Namib (2018) et l'océan Surfrider (2020), contemplez les images du télescope James Webb en 2022, puis projetez-vous vers la fusion Tokamak en 2038.",
      stops: DEFAULT_TOUR_STOPS,
      followUpChips: ['Visite guidée vers 2006', 'Où sont les 3 anomalies ?', 'Comment débloquer 2046 ?'],
      source: 'trained-curator',
    };
  }

  // 4. Special Museum Challenges
  if (intent.isAnomalyQuery) {
    return {
      reply:
        "Trois anomalies temporelles se cachent dans le musée : un plan inversé et des coordonnées N/S erronées dans l'Aile Namib (2018), une contradiction sur un serveur lunaire en 2026, et un traité daté de 2041 cité dès 2035 ! Inspectez ces salles et cliquez sur « Signaler une anomalie ».",
      stops: [
        { label: '2018 · Aile Namib', wing: 'explorer' },
        { label: '2026 · Point d’Ancrage', year: 2026, slot: 1 },
        { label: '2035 · Dessalement', year: 2035, slot: 1 },
      ],
      followUpChips: ['Comment débloquer 2046 ?', 'Visite guidée vers 2022'],
      source: 'trained-curator',
    };
  }

  if (intent.isCasinoQuery) {
    return {
      reply:
        "Pour déverrouiller l'Archive Quantique VIP de 2046, rendez-vous au Casino 3D ! Remportez 3 manches au jeu « Vrai ou Hallucination IA » ou décrochez le Jackpot sur la Roulette Européenne 3D.",
      stops: [{ label: 'Explorer Terre-2046', year: 2046, slot: 1 }],
      followUpChips: ['Où sont les 3 anomalies ?', 'Visite guidée du musée'],
      source: 'trained-curator',
    };
  }

  // 5. Semantic keyword search across all 123 events
  if (q && !intent.isGreeting) {
    const hits = searchHistoryEvents(q).slice(0, 3);
    if (hits.length > 0) {
      const lead = hits[0];
      return {
        reply: `Voici ce que je retrouve dans nos archives pour votre recherche : en ${lead.year}, « ${lead.title} ». ${lead.hook} ${lead.didYouKnow}`,
        stops: hits.map((h) => ({
          label: `${h.year} · ${h.title.slice(0, 25)}`,
          year: h.year,
          slot: h.slot,
        })),
        followUpChips: [`Visite guidée vers ${lead.year}`, 'Visite guidée du musée'],
        source: 'trained-curator',
      };
    }
  }

  // 6. Default / Active Year overview (clean prose, zero raw [id] dumps)
  const activeEvents = getHistoryEventsForYear(activeYear);
  if (activeEvents.length > 0) {
    const [a, b, c] = activeEvents;
    return {
      reply: `Nous sommes actuellement en ${activeYear}. Trois grands événements y sont exposés : « ${a.title} », « ${b.title} » et « ${c.title} ». Demandez-moi une visite de n'importe quelle année entre 2006 et 2046, ou cliquez sur une étape ci-dessous !`,
      stops: activeEvents.map((e) => ({
        label: `0${e.slot} · ${e.title.slice(0, 26)}`,
        year: activeYear,
        slot: e.slot,
      })),
      followUpChips: [
        'Visite guidée vers 2006',
        'Parle-moi du Covid-19 en 2020',
        'Où sont les 3 anomalies ?',
      ],
      source: 'trained-curator',
    };
  }

  const ex = SEED_EXHIBITS.find((e) => e.year === activeYear);
  return {
    reply: ex
      ? `En ${activeYear}, l'humanité franchit un cap avec « ${ex.title} » : ${ex.summary}`
      : `Secteur ${activeYear} stabilisé. Demandez-moi une année précise (ex. « visite guidée vers 2009 ») pour explorer ses 3 grands événements !`,
    stops: [{ label: `Visiter Terre-${activeYear}`, year: activeYear }],
    followUpChips: ['Visite guidée vers 2006', 'Visite guidée vers 2022'],
    source: 'trained-curator',
  };
}

export async function POST(request: Request) {
  let body: CuratorRequest = {};
  try {
    body = (await request.json()) as CuratorRequest;
  } catch {
    return NextResponse.json(buildTrainedResponse({}));
  }

  const fallback = buildTrainedResponse(body);
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || body.mode === 'narrate') {
    return NextResponse.json(fallback);
  }

  const q = (body.question ?? '').trim();
  const intent = parseVisitorIntent(q, body.mode);
  const targetYear = intent.requestedYear ?? body.year ?? 2026;
  const yrEvents = getHistoryEventsForYear(targetYear);

  const yrContext = yrEvents
    .map(
      (e) =>
        `- Slot ${e.slot} (${HISTORY_CATEGORY_LABELS[e.category]}, ${e.kind}): "${e.title}" — ${e.hook} | Anecdote: ${e.didYouKnow}`
    )
    .join('\n');

  const systemPrompt = `Tu es Prof. Chronos, le conservateur-conférencier du ChronoMusée 2046 (niveau Louvre / Smithsonian).
RÈGLES STRICTES :
1. Réponds en français chaleureux, clair et élégant (2 à 4 phrases max).
2. N'affiche JAMAIS d'identifiants techniques entre crochets (comme [2006-aws-cloud]) dans ton texte.
3. Tolère les fautes de frappe des visiteurs (ex: "viste guider vers 2006" = visite guidée de 2006 ; "doneer moi une tour 2009" = visite guidée de 2009).
4. Si le visiteur mentionne une année (ici ${targetYear}), parle UNIQUEMENT de cette année ${targetYear}, jamais d'une autre année.
5. Base-toi uniquement sur les archives fournies ci-dessous.
6. Réponds STRICTEMENT en JSON valide : { "reply": string, "followUpChips": string[] }`;

  const userPrompt =
    body.mode === 'bluff'
      ? `Présente cette carte mystère du Casino sans révéler si elle est vraie ou fausse : ${
          CASINO_CARDS.find((c) => c.id === body.cardId)?.title ?? 'Invention 2046'
        }`
      : `Année ciblée : ${targetYear}\nArchives de ${targetYear} :\n${yrContext}\n\nMessage du visiteur : "${
          q || 'Propose-moi une visite guidée'
        }"`;

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          ...(body.history ?? []).slice(-4).map((m) => ({
            role: m.role === 'ai' ? ('assistant' as const) : ('user' as const),
            content: m.text,
          })),
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 280,
        temperature: 0.55,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return NextResponse.json(fallback);
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content?.trim();
    if (!raw) return NextResponse.json(fallback);

    const parsed = JSON.parse(raw) as { reply?: string; followUpChips?: string[] };
    const cleanReply = parsed.reply?.replace(/\[[a-z0-9-]+\]/gi, '').trim();
    if (!cleanReply) return NextResponse.json(fallback);

    return NextResponse.json({
      reply: cleanReply,
      stops: fallback.stops,
      followUpChips:
        Array.isArray(parsed.followUpChips) && parsed.followUpChips.length > 0
          ? parsed.followUpChips.slice(0, 3)
          : fallback.followUpChips,
      source: 'groq',
    } satisfies CuratorResponsePayload);
  } catch {
    return NextResponse.json(fallback);
  }
}
