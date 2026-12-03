import { NextResponse } from 'next/server';
import { getEraForYear } from '@/lib/catalog';
import { getMongoClient } from '@/lib/mongodb';
import type { ExhibitArtifact, WingType } from '@/types/museum';

export async function GET() {
  const client = await getMongoClient();
  if (!client) {
    return NextResponse.json({ exhibits: [], source: 'static-only' });
  }

  try {
    const docs = await client
      .db('chronomusee')
      .collection('proposed_exhibits')
      .find({})
      .sort({ createdAt: -1 })
      .limit(25)
      .toArray();

    const mapped: ExhibitArtifact[] = docs.map((d, idx) => {
      const yr = typeof d.year === 'number' ? d.year : 2026;
      const era = getEraForYear(yr);
      const wing: WingType =
        d.wing === 'explorer' || d.wing === 'ocean' ? d.wing : 'main';
      return {
        id: `mcp-${String(d._id ?? idx)}`,
        year: yr,
        wing,
        era: era.era,
        title: String(d.title ?? 'Artefact Proposé via MCP'),
        subtitle: 'Contribution Externe Vérifiée (MCP)',
        summary: String(d.summary ?? ''),
        impactScore: 5200,
        eraMultiplier: era.multiplier,
        shape: 'octahedron',
        accentColor: era.accentColor,
        tags: ['mcp', 'communauté', String(yr)],
      };
    });

    return NextResponse.json({ exhibits: mapped, source: 'mongodb-atlas' });
  } catch {
    return NextResponse.json({ exhibits: [], source: 'fallback' });
  }
}
