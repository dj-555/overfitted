import { NextResponse } from 'next/server';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { SEED_EXHIBITS } from '@/lib/catalog';
import { getMongoClient } from '@/lib/mongodb';
import { sanitizeUserText } from '@/lib/sanitize';
import { ProposeExhibitSchema } from '@/types/museum';

function createMuseumMcpServer() {
  const server = new McpServer({
    name: 'chronomusee-2046-mcp',
    version: '1.0.0',
  });

  server.tool(
    'search_exhibits',
    'Rechercher des artefacts du ChronoMusée 2046 (2006-2046, Aile Explorateurs, Aile Océan).',
    {
      query: z.string().optional(),
      year: z.number().int().min(2006).max(2046).optional(),
      wing: z.enum(['main', 'explorer', 'ocean']).optional(),
    },
    async ({ query, year, wing }) => {
      const q = query?.toLowerCase().trim();
      const results = SEED_EXHIBITS.filter((ex) => {
        if (year !== undefined && ex.year !== year) return false;
        if (wing !== undefined && ex.wing !== wing) return false;
        if (
          q &&
          !ex.title.toLowerCase().includes(q) &&
          !ex.summary.toLowerCase().includes(q) &&
          !ex.tags.some((t) => t.toLowerCase().includes(q))
        ) {
          return false;
        }
        return true;
      }).map((ex) => ({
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
    'Générer un parcours de visite personnalisé à travers les époques 2006-2046 et les 3 ailes.',
    {
      theme: z.string().min(2).max(80),
      maxStops: z.number().int().min(2).max(6).default(4),
    },
    async ({ theme, maxStops }) => {
      const t = theme.toLowerCase();
      const scored = SEED_EXHIBITS.map((ex) => {
        const match =
          ex.title.toLowerCase().includes(t) ||
          ex.summary.toLowerCase().includes(t) ||
          ex.tags.some((tag) => tag.includes(t));
        return { ex, score: match ? 2 : 1 };
      })
        .sort((a, b) => b.score - a.score)
        .slice(0, maxStops)
        .map((s, idx) => ({
          step: idx + 1,
          year: s.ex.year,
          wing: s.ex.wing,
          title: s.ex.title,
          reason: s.ex.subtitle,
        }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ theme, itinerary: scored }, null, 2),
          },
        ],
      };
    }
  );

  server.tool(
    'propose_exhibit',
    'Proposer un nouvel artefact (2006-2046) avec validation stricte, protection anti-injection et étape de confirmation.',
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
                    'Relancez propose_exhibit avec confirmSubmission=true pour enregistrer cet artefact.',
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
    transport: 'streamable-http',
    endpoint: '/api/mcp',
    tools: ['search_exhibits', 'generate_guided_tour', 'propose_exhibit'],
  });
}
