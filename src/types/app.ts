// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Notizen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    inhalt?: string;
    erstellt_am?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface NotizErstellen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    neuer_titel?: string;
    neuer_inhalt?: string;
  };
}

export const APP_IDS = {
  NOTIZEN: '69b19515af4c3cfd1d0bbee1',
  NOTIZ_ERSTELLEN: '69b1951a3a42fdd64fb81200',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'notizen': {
    'titel': 'string/text',
    'inhalt': 'string/textarea',
    'erstellt_am': 'date/datetimeminute',
  },
  'notiz_erstellen': {
    'neuer_titel': 'string/text',
    'neuer_inhalt': 'string/textarea',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateNotizen = StripLookup<Notizen['fields']>;
export type CreateNotizErstellen = StripLookup<NotizErstellen['fields']>;