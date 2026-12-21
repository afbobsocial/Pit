export interface StudioPrinciple {
  number: string;
  title: string;
  body: string;
}

export interface SnippetItem {
  id: string;
  code: string;
  poolId: string;
  poolCode: string;
  poolName: string;
  title: string;
  feelsLike: string;
  prompt: string;
  codeSnippet?: string;
  codeLang?: string;
}

export interface SnippetPool {
  id: string;
  code: string;
  number: number;
  name: string;
  mood: string;
  items: SnippetItem[];
}

export interface SnippetsData {
  intro: string;
  principles: StudioPrinciple[];
  note: string;
  pools: SnippetPool[];
  totalCount: number;
}

export interface PlaybookSourceLink {
  label: string;
  url: string;
  note?: string;
}

export type PlaybookCategory =
  | "Page & scroll"
  | "Micro-interactions"
  | "Overlays & feedback"
  | "Head tracking";

export interface PlaybookEffect {
  id: string;
  number: string;
  rawNumber: number;
  section: "Starter effects" | "Head-tracking effects";
  category: PlaybookCategory;
  title: string;
  looksLike: string;
  useItFor: string;
  prompt: string;
  whenItGoesWrong: string;
  followUpPrompt?: string;
  noteAfterPrompt?: string;
}

export interface ChangelogRow {
  date: string;
  added: string;
  notes: string;
}

export interface PlaybookData {
  updatedDate: string;
  howToUseIntro: string;
  howToUseSteps: string[];
  howToUseOutro: string;
  habitsIntro: string;
  habits: { title: string; body: string }[];
  baseMotionRules: string;
  habitsSources: PlaybookSourceLink[];
  starterIntro: string;
  headTrackingIntro: string;
  headTrackingSources: PlaybookSourceLink[];
  effects: PlaybookEffect[];
  changelogNote: string;
  changelogRows: ChangelogRow[];
  sources: PlaybookSourceLink[];
  totalCount: number;
}

export interface DispatchItem {
  slug: string;
  date: string;
  formattedDate: string;
  title: string;
  kind: string;
  summary: string;
  readingMinutes: number;
  highlights: string[];
  html: string;
}

export interface PitData {
  snippets: SnippetsData;
  playbook: PlaybookData;
  dispatches: DispatchItem[];
  totalItems: number;
}
