// Fichas: leitura e escrita. Quem pode ver/editar é decidido pela RLS do banco.
import { fail, ok, type Result } from "@/lib/result";
import { supabase } from "@/lib/supabase";
import type {
  Character,
  CharacterListItem,
  CharacterMove,
  CharacterTechnique,
  Playbook,
  PlaybookMove,
  Technique,
} from "./types";

export async function listPlaybooks(): Promise<Result<Playbook[]>> {
  const { data, error } = await supabase
    .from("playbooks")
    .select("*")
    .order("name");
  if (error) return fail(error);
  return ok((data ?? []) as Playbook[]);
}

export async function listPlaybookMoves(
  playbookId?: string,
): Promise<Result<(PlaybookMove & { playbook: { name: string } | null })[]>> {
  let q = supabase
    .from("playbook_moves")
    .select("*, playbook:playbooks(name)")
    .order("ord");
  if (playbookId) q = q.eq("playbook_id", playbookId);
  const { data, error } = await q;
  if (error) return fail(error);
  return ok((data ?? []) as never);
}

const TEC_COLS = "id, name, summary, approaches, category, rare, stamp";

// Biblioteca de técnicas avançadas (Apêndice A do livro).
export async function listTechniques(): Promise<Result<Technique[]>> {
  const { data, error } = await supabase
    .from("techniques")
    .select(TEC_COLS)
    .not("category", "is", null)
    .order("name");
  if (error) return fail(error);
  return ok((data ?? []) as Technique[]);
}

export async function addTechnique(
  characterId: string,
  techniqueId: string,
): Promise<Result> {
  const { error } = await supabase
    .from("character_techniques")
    .insert({ character_id: characterId, technique_id: techniqueId, level: 1 });
  if (error) return fail(error);
  return ok(undefined);
}

// Fichas da campanha (as minhas e as dos colegas; o mestre vê todas).
export async function listCharacters(
  campaignId: string,
): Promise<Result<CharacterListItem[]>> {
  const { data, error } = await supabase
    .from("characters")
    .select("id, name, player_id, portrait_path, playbook:playbooks(name)")
    .eq("campaign_id", campaignId)
    .order("created_at");
  if (error) return fail(error);
  const rows = (data ?? []) as unknown as {
    id: string;
    name: string;
    player_id: string;
    portrait_path: string | null;
    playbook: { name: string } | null;
  }[];
  if (!rows.length) return ok([]);
  const { data: profs } = await supabase
    .from("profiles")
    .select("id, name")
    .in("id", [...new Set(rows.map((r) => r.player_id))]);
  const nomes = new Map(
    (profs ?? []).map((p) => [p.id as string, p.name as string]),
  );
  return ok(
    rows.map((r) => ({
      id: r.id,
      name: r.name,
      player_id: r.player_id,
      portrait_path: r.portrait_path,
      player_name: nomes.get(r.player_id) ?? "Jogador",
      playbook_name: r.playbook?.name ?? "",
    })),
  );
}

export async function getCharacter(
  id: string,
): Promise<Result<Character & { playbook: Playbook; player_name: string }>> {
  const { data, error } = await supabase
    .from("characters")
    .select("*, playbook:playbooks(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) return fail(error);
  if (!data) return { ok: false, error: "Ficha não encontrada." };
  const { data: p } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", data.player_id)
    .maybeSingle();
  return ok({
    ...(data as object),
    player_name: (p?.name as string) ?? "Jogador",
  } as never);
}

export async function listCharacterMoves(
  characterId: string,
): Promise<Result<CharacterMove[]>> {
  const { data, error } = await supabase
    .from("character_moves")
    .select("id, origin, move:playbook_moves(*, playbook:playbooks(name))")
    .eq("character_id", characterId)
    .order("created_at");
  if (error) return fail(error);
  return ok((data ?? []) as never);
}

export async function listCharacterTechniques(
  characterId: string,
): Promise<Result<CharacterTechnique[]>> {
  const { data, error } = await supabase
    .from("character_techniques")
    .select(
      "id, level, custom_name, description, approaches, technique:techniques(id, name, summary, approaches, category, rare, stamp)",
    )
    .eq("character_id", characterId)
    .order("created_at");
  if (error) return fail(error);
  return ok((data ?? []) as never);
}

export type NovoPersonagem = {
  campaign_id: string;
  playbook_id: string;
  name: string;
  backgrounds: string[];
  demeanor: string;
  hometown: string;
  training: string;
  fighting_style: string;
  creativity: number;
  focus: number;
  harmony: number;
  passion: number;
  balance: number;
  center: number;
  trait_data: Record<string, string>;
  moveIds: string[];
  techniqueId: string | null;
};

// Cria a ficha e depois os movimentos/técnica iniciais. Se algo falhar, desfaz a ficha.
export async function createCharacter(
  i: NovoPersonagem,
): Promise<Result<string>> {
  if (!i.name.trim()) return { ok: false, error: "Dê um nome ao personagem." };
  const { moveIds, techniqueId, ...ficha } = i;
  const { data, error } = await supabase
    .from("characters")
    .insert({ ...ficha, name: i.name.trim() })
    .select("id")
    .single();
  if (error) return fail(error);
  const id = data.id as string;

  if (moveIds.length) {
    const r = await supabase.from("character_moves").insert(
      moveIds.map((m) => ({
        character_id: id,
        move_id: m,
        origin: "inicial",
      })),
    );
    if (r.error) {
      await supabase.from("characters").delete().eq("id", id);
      return fail(r.error);
    }
  }
  if (techniqueId) {
    const r = await supabase
      .from("character_techniques")
      .insert({ character_id: id, technique_id: techniqueId, level: 1 });
    if (r.error) {
      await supabase.from("characters").delete().eq("id", id);
      return fail(r.error);
    }
  }
  return ok(id);
}

// Atualiza campos da ficha (só o que for passado).
export async function updateCharacter(
  id: string,
  patch: Partial<Character>,
): Promise<Result> {
  const { error } = await supabase
    .from("characters")
    .update(patch)
    .eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function deleteCharacter(id: string): Promise<Result> {
  const { error } = await supabase.from("characters").delete().eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function addCharacterMove(
  characterId: string,
  moveId: string,
  origin: "proprio" | "outro",
): Promise<Result> {
  const { error } = await supabase
    .from("character_moves")
    .insert({ character_id: characterId, move_id: moveId, origin });
  if (error) return fail(error);
  return ok(undefined);
}

export async function removeCharacterMove(id: string): Promise<Result> {
  const { error } = await supabase
    .from("character_moves")
    .delete()
    .eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

// Técnica livre (nome, abordagens e descrição escritos pelo jogador).
export async function addCustomTechnique(
  characterId: string,
  t: { custom_name: string; description: string; approaches: string[] },
): Promise<Result> {
  if (!t.custom_name.trim())
    return { ok: false, error: "Dê um nome à técnica." };
  const { error } = await supabase.from("character_techniques").insert({
    character_id: characterId,
    custom_name: t.custom_name.trim(),
    description: t.description.trim() || null,
    approaches: t.approaches,
    level: 1,
  });
  if (error) return fail(error);
  return ok(undefined);
}

export async function setTechniqueLevel(
  id: string,
  level: number,
): Promise<Result> {
  const { error } = await supabase
    .from("character_techniques")
    .update({ level })
    .eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function removeTechnique(id: string): Promise<Result> {
  const { error } = await supabase
    .from("character_techniques")
    .delete()
    .eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}
