import type { WingType } from './museum';

export type KnowledgeSourceName =
  | 'NASA'
  | 'Wikipedia'
  | 'Wikimedia'
  | 'Open-Meteo'
  | 'Groq-2046'
  | 'Archive';

export interface EnrichedMedia {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  sourceName: KnowledgeSourceName;
  sourceUrl?: string;
  year: number;
}

export interface LiveTelemetryBadge {
  wing: 'explorer' | 'ocean';
  locationLabel: string;
  coordinates: string;
  metrics: Array<{ label: string; value: string; unit: string }>;
  fetchedAt: string;
  isLive: boolean;
}

export interface KnowledgePayload {
  year: number;
  wing: WingType;
  topicTitle: string;
  media: EnrichedMedia[];
  telemetry: LiveTelemetryBadge | null;
  aiSynthesis: string | null;
  cachedAt: string;
}
