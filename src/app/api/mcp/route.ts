import { NextResponse } from 'next/server';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { ALL_YEAR_CHAMBERS, getEraForYear, SEED_EXHIBITS } from '@/lib/catalog';
import { getHistoryEventsForYear, searchHistoryEvents } from '@/lib/history';
import { getMongoClient } from '@/lib/mongodb';
import { sanitizeUserText } from '@/lib/sanitize';
import { HistoryCategorySchema } from '@/types/history';
import { ProposeExhibitSchema, type ExhibitArtifact, type WingType } from '@/types/museum';

async function loadUnifiedCatalog(): Promise<ExhibitArtifact[]> {
  const combined: ExhibitArtifact[] = [...SEED_EXHIBITS];
  const coveredYears = new Set(SEED_EXHIBITS.filter((e) => e.wing === 'main').map((e) => e.year));

  for (const meta of ALL_YEAR_CHAMBERS) {
    if (!coveredYears.has(meta.year)) {
      const era = getEraForYear(meta.year);
      combined.push({
        id: `terra-${meta.year}`,
        year: meta.year,
        wing: 'main',
        era: era.era,
        title: meta.planetName,
        subtitle: meta.breakthrough,
        summary: `Archive planétaire ${meta.year} (${meta.tagline}) : ${meta.breakthrough}.`,
        impactScore: 3400 + (meta.year - 2006) * 125,
        eraMultiplier: era.multiplier,
        shape: 'icosahedron',
        accentColor: meta.accentColor,
        tags: [String(meta.year), era.era, 'planète'],
      });
    }
  }

  const client = await getMongoClient();
  if (client) {
    try {
      const docs = await client
        .db('chronomusee')
        .collection('proposed_exhibits')
        .find({})
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray();

      docs.forEach((d, idx) => {
        const yr = typeof d.year === 'number' ? d.year : 2026;
        const era = getEraForYear(yr);
        const wing: WingType =
          d.wing === 'explorer' || d.wing === 'ocean' ? d.wing : 'main';
        combined.push({
          id: `mcp-${String(d._id ?? idx)}`,
          year: yr,
          wing,
          era: era.era,
          title: String(d.title ?? 'Artefact Proposé'),
          subtitle: 'Exposition Éphémère (MCP)',
          summary: String(d.summary ?? ''),
          impactScore: 5200,
          eraMultiplier: era.multiplier,
          shape: 'octahedron',
          accentColor: era.accentColor,
          tags: ['mcp', 'éphémère', String(yr)],
        });
      });
    } catch {
      // Fallback to local catalog cleanly
    }
  }

  return combined;
}

function createMuseumMcpServer() {
  const server = new McpServer({
    name: 'chronomusee-2046-mcp',
    version: '2.0.0',
  });

  server.tool(
    'search_exhibits',
    'Rechercher des réussites humaines dans le ChronoMusée 2046 (41 Terres 2006-2046, Aile II Explorateurs Namib, Aile III Océan Surfrider et Expositions Éphémères).',
    {
      query: z.string().optional(),
      year: z.number().int().min(2006).max(2046).optional(),
      wing: z.enum(['main', 'explorer', 'ocean']).optional(),
    },
    async ({ query, year, wing }) => {
      const catalog = await loadUnifiedCatalog();
      const q = query?.toLowerCase().trim();
      const results = catalog
        .filter((ex) => {
          if (year !== undefined && ex.year !== year) return false;
          if (wing !== undefined && ex.wing !== wing) return false;
          if (
            q &&
            !ex.title.toLowerCase().includes(q) &&
            !ex.subtitle.toLowerCase().includes(q) &&
            !ex.summary.toLowerCase().includes(q) &&
            !ex.tags.some((t) => t.toLowerCase().includes(q))
          ) {
            return false;
          }
          return true;
        })
        .slice(0, 15)
        .map((ex) => ({
          id: ex.id,
          year: ex.year,
          wing: ex.wing,
          title: ex.title,
          subtitle: ex.subtitle,
          summary: ex.summary,
        }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ count: results.length, exhibits: results }, null, 2),
          },
        ],
      };
    }
  );

  server.tool(
    'generate_guided_tour',
    'Construire une visite guidée thématique du Musée des Réussites de l’Humanité (2006-2046) reliant le Sujet Principal et les ailes Explorateurs & Surfrider.',
    {
      theme: z.string().min(2).max(80),
      maxStops: z.number().int().min(2).max(8).default(5),
    },
    async ({ theme, maxStops }) => {
      const catalog = await loadUnifiedCatalog();
      const t = theme.toLowerCase();
      const scored = catalog
        .map((ex) => {
          const match =
            ex.title.toLowerCase().includes(t) ||
            ex.subtitle.toLowerCase().includes(t) ||
            ex.summary.toLowerCase().includes(t) ||
            ex.tags.some((tag) => tag.includes(t));
          return { ex, score: match ? 3 : ex.wing !== 'main' ? 2 : 1 };
        })
        .sort((a, b) => b.score - a.score || a.ex.year - b.ex.year)
        .slice(0, maxStops)
        .map((s, idx) => ({
          step: idx + 1,
          year: s.ex.year,
          wing: s.ex.wing,
          title: s.ex.title,
          curatorNote: s.ex.subtitle,
        }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ museum: 'ChronoMusée 2046', theme, itinerary: scored }, null, 2),
          },
        ],
      };
    }
  );

  server.tool(
    'propose_exhibit',
    'Restaurer un souvenir effacé de 2046 en proposant une œuvre pour l’Exposition Éphémère du Musée (validation stricte, anti-injection et confirmation).',
    ProposeExhibitSchema.shape,
    async (input) => {
      const cleanTitle = sanitizeUserText(input.title);
      const cleanSummary = sanitizeUserText(input.summary);

      if (!cleanTitle.safe || !cleanSummary.safe) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: cleanTitle.reason || cleanSummary.reason || 'Entrée rejetée.',
            },
          ],
        };
      }

      if (!input.confirmSubmission) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  status: 'CONFIRMATION_REQUIRED',
                  preview: {
                    year: input.year,
                    wing: input.wing,
                    title: cleanTitle.cleaned,
                    summary: cleanSummary.cleaned,
                  },
                  message:
                    'Relancez propose_exhibit avec confirmSubmission=true pour exposer ce souvenir dans le Musée 3D.',
                },
                null,
                2
              ),
            },
          ],
        };
      }

      let storedIn = 'memory-catalog';
      const client = await getMongoClient();
      if (client) {
        try {
          await client.db('chronomusee').collection('proposed_exhibits').insertOne({
            year: input.year,
            wing: input.wing,
            title: cleanTitle.cleaned,
            summary: cleanSummary.cleaned,
            createdAt: new Date(),
          });
          storedIn = 'mongodb-atlas';
        } catch {
          // Graceful fallback
        }
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                status: 'ACCEPTED',
                storedIn,
                exhibit: {
                  year: input.year,
                  wing: input.wing,
                  title: cleanTitle.cleaned,
                  summary: cleanSummary.cleaned,
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.tool(
    'get_year_events',
    'Récupérer les 3 Grands Événements documentés pour une année donnée (2006-2046) avec faits clés et sources.',
    {
      year: z.number().int().min(2006).max(2046),
    },
    async ({ year }) => {
      const events = getHistoryEventsForYear(year).map((ev) => ({
        id: ev.id,
        year: ev.year,
        slot: ev.slot,
        category: ev.category,
        kind: ev.kind,
        title: ev.title,
        hook: ev.hook,
        keyFacts: ev.keyFacts,
        sources: ev.sources,
      }));
      return {
        content: [{ type: 'text', text: JSON.stringify({ year, events }, null, 2) }],
      };
    }
  );

  server.tool(
    'search_events',
    'Rechercher parmi les 123 événements historiques du ChronoMusée 2046 par mot-clé ou catégorie.',
    {
      query: z.string().optional(),
      category: HistoryCategorySchema.optional(),
    },
    async ({ query, category }) => {
      const matches = searchHistoryEvents(query, category)
        .slice(0, 15)
        .map((ev) => ({
          id: ev.id,
          year: ev.year,
          category: ev.category,
          kind: ev.kind,
          title: ev.title,
          hook: ev.hook,
          sources: ev.sources,
        }));
      return {
        content: [
          { type: 'text', text: JSON.stringify({ count: matches.length, events: matches }, null, 2) },
        ],
      };
    }
  );

  server.tool(
    'compare_years',
    'Comparer les 3 Grands Événements de deux années (2006-2046) pour analyser les évolutions.',
    {
      a: z.number().int().min(2006).max(2046),
      b: z.number().int().min(2006).max(2046),
    },
    async ({ a, b }) => {
      const format = (yr: number) =>
        getHistoryEventsForYear(yr).map((ev) => ({
          id: ev.id,
          category: ev.category,
          kind: ev.kind,
          title: ev.title,
          hook: ev.hook,
        }));
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ yearA: { year: a, events: format(a) }, yearB: { year: b, events: format(b) } }, null, 2),
          },
        ],
      };
    }
  );

  return server;
}

async function handleMcpRequest(req: Request) {
  const server = createMuseumMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export async function POST(req: Request) {
  return handleMcpRequest(req);
}

export async function GET() {
  return NextResponse.json({
    name: 'chronomusee-2046-mcp',
    version: '2.0.0',
    sujetPrincipal: "Le Musée des Réussites de l'Humanité (2006-2046)",
    transport: 'streamable-http',
    endpoint: '/api/mcp',
    tools: [
      'search_exhibits',
      'generate_guided_tour',
      'propose_exhibit',
      'get_year_events',
      'search_events',
      'compare_years',
    ],
  });
}
