// Tipos das campanhas (os nomes seguem as colunas do banco).
export type Campaign = {
  id: string;
  master_id: string;
  title: string;
  description: string | null;
  invite_code: string;
  created_at: string;
  updated_at: string;
  system: 'avatar' | 'jlu';
};

export type CampaignMember = {
  id: string;
  campaign_id: string;
  player_id: string;
  created_at: string;
  player_name: string;
};
