import { NextResponse } from 'next/server';
import { getEnrichedKnowledge } from '@/lib/knowledge';
import type { WingType } from '@/types/museum';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const yearParam = Number(searchParams.get('year') ?? 2026);
  const wingParam = (searchParams.get('wing') ?? 'main') as WingType;

  const validWing: WingType =
    wingParam === 'explorer' || wingParam === 'ocean' ? wingParam : 'main';
  const validYear = Number.isFinite(yearParam)
    ? Math.min(2046, Math.max(2006, Math.round(yearParam)))
    : 2026;

  const payload = await getEnrichedKnowledge(validYear, validWing);
  return NextResponse.json(payload);
}
