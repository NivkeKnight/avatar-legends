// Tipos dos NPCs (os nomes seguem as colunas do banco).
export type Npc = {
  id: string;
  campaign_id: string | null;
  name: string;
  role: string | null;
  description: string | null;
  training: string | null;
  fatigue_max: number;
  conditions_max: number;
  fatigue: number;
  conditions: string[];
  statuses: string[];
  balance_principle: string | null;
  balance: number | null;
  techniques_text: string | null;
  revealed: boolean;
  created_at: string;
};

// Corações (0 a 5) que uma ficha tem com um NPC.
export type NpcRel = {
  id: string;
  npc_id: string;
  character_id: string;
  hearts: number;
};
