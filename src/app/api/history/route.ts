import { NextResponse } from 'next/server';
import {
  ALL_HISTORY_EVENTS,
  getHistoryEventsForYear,
  searchHistoryEvents,
} from '@/lib/history';
import { getMongoClient } from '@/lib/mongodb';
import { HistoryCategorySchema } from '@/types/history';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get('year');
  const query = searchParams.get('q') ?? undefined;
  const catRaw = searchParams.get('category');

  const parsedCat = catRaw ? HistoryCategorySchema.safeParse(catRaw) : null;
  const category = parsedCat?.success ? parsedCat.data : undefined;

  let events = ALL_HISTORY_EVENTS;

  if (yearParam) {
    const yr = Number(yearParam);
    if (Number.isInteger(yr) && yr >= 2006 && yr <= 2046) {
      events = getHistoryEventsForYear(yr);
    }
  } else if (query || category) {
    events = searchHistoryEvents(query, category);
  }

  // Optional MongoDB Atlas mirror sync (never blocks or fails offline)
  if (!yearParam && !query && !category && searchParams.get('sync') === '1') {
    const client = await getMongoClient();
    if (client) {
      try {
        const col = client.db('chronomusee').collection('history_events');
        await Promise.all(
          ALL_HISTORY_EVENTS.map((ev) =>
            col.updateOne({ id: ev.id }, { $set: ev }, { upsert: true })
          )
        );
      } catch {
        // Ignore mirror error
      }
    }
  }

  return NextResponse.json({
    count: events.length,
    events,
    source: 'chronomusee-verified-catalog',
  });
}
