import mediaMapRaw from '@/data/history-media.json';
import y2006 from '@/data/history/2006.json';
import y2007 from '@/data/history/2007.json';
import y2008 from '@/data/history/2008.json';
import y2009 from '@/data/history/2009.json';
import y2010 from '@/data/history/2010.json';
import y2011 from '@/data/history/2011.json';
import y2012 from '@/data/history/2012.json';
import y2013 from '@/data/history/2013.json';
import y2014 from '@/data/history/2014.json';
import y2015 from '@/data/history/2015.json';
import y2016 from '@/data/history/2016.json';
import y2017 from '@/data/history/2017.json';
import y2018 from '@/data/history/2018.json';
import y2019 from '@/data/history/2019.json';
import y2020 from '@/data/history/2020.json';
import y2021 from '@/data/history/2021.json';
import y2022 from '@/data/history/2022.json';
import y2023 from '@/data/history/2023.json';
import y2024 from '@/data/history/2024.json';
import y2025 from '@/data/history/2025.json';
import y2026 from '@/data/history/2026.json';
import y2027 from '@/data/history/2027.json';
import y2028 from '@/data/history/2028.json';
import y2029 from '@/data/history/2029.json';
import y2030 from '@/data/history/2030.json';
import y2031 from '@/data/history/2031.json';
import y2032 from '@/data/history/2032.json';
import y2033 from '@/data/history/2033.json';
import y2034 from '@/data/history/2034.json';
import y2035 from '@/data/history/2035.json';
import y2036 from '@/data/history/2036.json';
import y2037 from '@/data/history/2037.json';
import y2038 from '@/data/history/2038.json';
import y2039 from '@/data/history/2039.json';
import y2040 from '@/data/history/2040.json';
import y2041 from '@/data/history/2041.json';
import y2042 from '@/data/history/2042.json';
import y2043 from '@/data/history/2043.json';
import y2044 from '@/data/history/2044.json';
import y2045 from '@/data/history/2045.json';
import y2046 from '@/data/history/2046.json';
import {
  HistoricalEventSchema,
  type HistoricalEvent,
  type HistoryCategory,
  type HistoryImage,
} from '@/types/history';
import type { EnrichedMedia } from '@/types/knowledge';

type MediaBucket = { image: HistoryImage; gallery: HistoryImage[] };
const MEDIA_MAP = mediaMapRaw as Record<string, MediaBucket>;

const RAW_YEARS = [
  y2006, y2007, y2008, y2009, y2010, y2011, y2012, y2013, y2014, y2015,
  y2016, y2017, y2018, y2019, y2020, y2021, y2022, y2023, y2024, y2025,
  y2026, y2027, y2028, y2029, y2030, y2031, y2032, y2033, y2034, y2035,
  y2036, y2037, y2038, y2039, y2040, y2041, y2042, y2043, y2044, y2045,
  y2046,
];

export const HISTORY_CATEGORY_LABELS: Record<HistoryCategory, string> = {
  science: 'Science',
  space: 'Espace',
  society: 'Société',
  planet: 'Planète',
  tech: 'Technologie',
  culture: 'Culture',
  health: 'Santé',
};

function hydrateEvent(raw: unknown): HistoricalEvent {
  const base = HistoricalEventSchema.parse(raw);
  const media = MEDIA_MAP[base.id];
  return {
    ...base,
    image: base.image ?? media?.image,
    gallery: base.gallery.length > 0 ? base.gallery : (media?.gallery ?? []),
  };
}

export const ALL_HISTORY_EVENTS: HistoricalEvent[] = RAW_YEARS.flat().map(hydrateEvent);

const BY_YEAR = new Map<number, HistoricalEvent[]>();
const BY_ID = new Map<string, HistoricalEvent>();

for (const ev of ALL_HISTORY_EVENTS) {
  BY_ID.set(ev.id, ev);
  const list = BY_YEAR.get(ev.year) ?? [];
  list.push(ev);
  list.sort((a, b) => a.slot - b.slot);
  BY_YEAR.set(ev.year, list);
}

export function getHistoryEventsForYear(year: number): HistoricalEvent[] {
  const safe = Math.min(2046, Math.max(2006, Math.round(year)));
  return BY_YEAR.get(safe) ?? [];
}

export function getHistoryEventById(id: string): HistoricalEvent | undefined {
  return BY_ID.get(id);
}

export function searchHistoryEvents(
  query?: string,
  category?: HistoryCategory
): HistoricalEvent[] {
  const q = query?.toLowerCase().trim();
  return ALL_HISTORY_EVENTS.filter((ev) => {
    if (category && ev.category !== category) return false;
    if (!q) return true;
    return (
      ev.title.toLowerCase().includes(q) ||
      ev.hook.toLowerCase().includes(q) ||
      ev.story.toLowerCase().includes(q) ||
      ev.tags.some((t) => t.toLowerCase().includes(q)) ||
      String(ev.year) === q
    );
  });
}

export function toEnrichedMedia(ev: HistoricalEvent): EnrichedMedia {
  return {
    id: ev.id,
    title: ev.title,
    description: ev.hook,
    imageUrl: ev.image?.url ?? '',
    sourceName: ev.image?.credit.includes('NASA') ? 'NASA' : 'Wikipedia',
    sourceUrl: ev.image?.sourceUrl ?? ev.sources[0]?.url,
    year: ev.year,
  };
}
