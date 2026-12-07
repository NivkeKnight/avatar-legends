// Tipos da ficha (nomes seguem as colunas do banco).
export type Cap = "criatividade" | "foco" | "harmonia" | "paixao";
export type Stats = Record<Cap, number>;

export type CondicaoDef = {
  key: string;
  name: string;
  penalty: string;
  remove: string;
};

export type Playbook = {
  id: string;
  slug: string;
  name: string;
  book: string;
  principle_a: string;
  principle_b: string;
  growth_question: string | null;
  growth_note: string | null;
  trait_name: string | null;
  trait_text: string | null;
  balance_moment: string | null;
  history_questions: string[];
  connection_templates: string[];
  demeanors: string[];
  base_stats: Stats;
  conditions: CondicaoDef[];
  initial_moves: number;
  starting_technique_id: string | null;
};

export type PlaybookMove = {
  id: string;
  playbook_id: string;
  name: string;
  body: string | null;
  ord: number | null;
  raises_ability: Cap | null;
  raises_max: number | null;
};

export type Technique = {
  id: string;
  name: string;
  summary: string | null;
  approaches: string[];
  category: string | null;
  rare: boolean;
  stamp: string | null;
};

export type Character = {
  id: string;
  player_id: string;
  campaign_id: string;
  playbook_id: string;
  name: string;
  appearance: string | null;
  backgrounds: string[];
  demeanor: string | null;
  hometown: string | null;
  training: string;
  fighting_style: string | null;
  creativity: number;
  focus: number;
  harmony: number;
  passion: number;
  fatigue: number;
  conditions: string[];
  statuses: string[];
  balance: number;
  center: number;
  balance_moment_unlocked: boolean;
  growth_marks: number;
  story_answers: Record<string, string>;
  connections: string[];
  trait_data: Record<string, any>;
  advancements: Record<string, number>;
  notes: string | null;
};

export type CharacterListItem = {
  id: string;
  name: string;
  player_id: string;
  player_name: string;
  playbook_name: string;
  portrait_path: string | null;
};

export type CharacterMove = {
  id: string;
  origin: string;
  move: PlaybookMove & { playbook: { name: string } | null };
};

export type CharacterTechnique = {
  id: string;
  level: number;
  custom_name: string | null;
  description: string | null;
  approaches: string[];
  technique: Technique | null;
};
