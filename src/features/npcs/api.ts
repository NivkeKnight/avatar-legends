// NPCs da campanha, corações (relação com as fichas) e segredos do mestre.
// Quem vê o quê é decidido pela RLS do banco (jogador só vê NPC revelado).
import { fail, ok, type Result } from '@/lib/result';
import { supabase } from '@/lib/supabase';
import type { Npc, NpcRel } from './types';

const COLS =
  'id, campaign_id, name, role, description, training, fatigue_max, conditions_max, fatigue, conditions, statuses, balance_principle, balance, techniques_text, revealed, created_at';

export async function listNpcs(campaignId: string): Promise<Result<Npc[]>> {
  const { data, error } = await supabase
    .from('npcs').select(COLS).eq('campaign_id', campaignId).order('created_at');
  if (error) return fail(error);
  return ok((data ?? []) as Npc[]);
}

export async function getNpc(id: string): Promise<Result<Npc>> {
  const { data, error } = await supabase.from('npcs').select(COLS).eq('id', id).maybeSingle();
  if (error) return fail(error);
  if (!data) return { ok: false, error: 'NPC não encontrado.' };
  return ok(data as Npc);
}

// master_id é preenchido pelo próprio banco.
export async function createNpc(campaignId: string, name: string): Promise<Result<Npc>> {
  const n = name.trim();
  if (!n) return { ok: false, error: 'Informe o nome do NPC.' };
  const { data, error } = await supabase
    .from('npcs').insert({ campaign_id: campaignId, name: n }).select(COLS).single();
  if (error) return fail(error);
  return ok(data as Npc);
}

export async function updateNpc(id: string, patch: Partial<Npc>): Promise<Result> {
  const { error } = await supabase.from('npcs').update(patch).eq('id', id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function deleteNpc(id: string): Promise<Result> {
  const { error } = await supabase.from('npcs').delete().eq('id', id);
  if (error) return fail(error);
  return ok(undefined);
}

// Corações de vários NPCs de uma vez.
export async function listRelations(npcIds: string[]): Promise<Result<NpcRel[]>> {
  if (!npcIds.length) return ok([]);
  const { data, error } = await supabase
    .from('npc_relationships').select('id, npc_id, character_id, hearts').in('npc_id', npcIds);
  if (error) return fail(error);
  return ok((data ?? []) as NpcRel[]);
}

// Cria ou atualiza os corações de uma ficha com um NPC.
export async function setHearts(npcId: string, characterId: string, hearts: number): Promise<Result> {
  const { error } = await supabase
    .from('npc_relationships')
    .upsert({ npc_id: npcId, character_id: characterId, hearts }, { onConflict: 'npc_id,character_id' });
  if (error) return fail(error);
  return ok(undefined);
}

// Anotações privadas do mestre sobre o NPC.
export async function getSecret(npcId: string): Promise<Result<string>> {
  const { data, error } = await supabase
    .from('npc_secrets').select('content').eq('npc_id', npcId).maybeSingle();
  if (error) return fail(error);
  return ok((data?.content as string) ?? '');
}

export async function saveSecret(npcId: string, content: string): Promise<Result> {
  const { error } = await supabase
    .from('npc_secrets').upsert({ npc_id: npcId, content }, { onConflict: 'npc_id' });
  if (error) return fail(error);
  return ok(undefined);
}
