export enum AppTab {
  PenalCode = 'PenalCode',
  Chat = 'Chat',
  Report = 'Report',
  Translator = 'Translator',
  History = 'History',
}

export interface PenalCodeResult {
  code: string;
  title: string;
  description: string[];
  elements: string[];
  bookingStatus: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export enum HistoryItemType {
  PenalCode = 'Penal Code Lookup',
  Report = 'Report Synopsis',
  Translation = 'Translation',
}

export interface PenalCodeHistoryItem {
  type: HistoryItemType.PenalCode;
  query: string;
  results: PenalCodeResult[];
}

export interface ReportHistoryItem {
    type: HistoryItemType.Report;
    notes: string;
    synopsis: string;
}

export interface TranslationHistoryItem {
    type: HistoryItemType.Translation;
    fromText: string;
    toText: string;
    language: string;
}

export type HistoryItem = (PenalCodeHistoryItem | ReportHistoryItem | TranslationHistoryItem) & {
  id: string;
  timestamp: string;
};
