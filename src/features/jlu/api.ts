// Fichas do JLU: leitura e escrita. Quem pode ver/editar é decidido pela RLS do banco.
import { fail, ok, type Result } from "@/lib/result";
import { supabase } from "@/lib/supabase";
import { fichaVazia, normalizar, type JluData } from "./data";

export type JluListItem = {
  id: string;
  name: string;
  player_id: string;
  player_name: string;
  tier: string;
};
export type JluRow = {
  id: string;
  campaign_id: string;
  player_id: string;
  name: string;
  data: JluData;
};

export async function listJlu(
  campaignId: string,
): Promise<Result<JluListItem[]>> {
  const { data, error } = await supabase
    .from("jlu_characters")
    .select("id, name, player_id, data")
    .eq("campaign_id", campaignId)
    .order("created_at");
  if (error) return fail(error);
  const rows = (data ?? []) as {
    id: string;
    name: string;
    player_id: string;
    data: Partial<JluData>;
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
      player_name: nomes.get(r.player_id) ?? "Jogador",
      tier: r.data?.tier ?? "D",
    })),
  );
}

export async function getJlu(
  id: string,
): Promise<Result<JluRow & { player_name: string }>> {
  const { data, error } = await supabase
    .from("jlu_characters")
    .select("*")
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
    data: normalizar(data.data),
    player_name: (p?.name as string) ?? "Jogador",
  } as never);
}

export async function createJlu(
  campaignId: string,
  name = "Novo herói",
): Promise<Result<string>> {
  const { data, error } = await supabase
    .from("jlu_characters")
    .insert({ campaign_id: campaignId, name, data: fichaVazia() } as never)
    .select("id")
    .single();
  if (error) return fail(error);
  return ok(data.id as string);
}

export async function saveJlu(
  id: string,
  name: string,
  d: JluData,
): Promise<Result> {
  const { error } = await supabase
    .from("jlu_characters")
    .update({ name: name.trim() || "Sem nome", data: d } as never)
    .eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function deleteJlu(id: string): Promise<Result> {
  const { error } = await supabase.from("jlu_characters").delete().eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

// Biblioteca de poderes (Graus 1 e 2)
export type Habilidade = { nome: string; ativacao: string; texto: string };
export type JluPower = {
  id: string;
  name: string;
  category: string;
  pax_per_grade: number;
  intro: string;
  grade1: Habilidade[];
  grade2: Habilidade[];
  grade3: Habilidade[];
  grade4: Habilidade[];
  grade5: Habilidade[];
};

export async function listPowers(): Promise<Result<JluPower[]>> {
  const { data, error } = await supabase
    .from("jlu_powers")
    .select(
      "id, name, category, pax_per_grade, intro, grade1, grade2, grade3, grade4, grade5",
    )
    .order("name");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluPower[]);
}

// Biblioteca de arquétipos
export type JluArchetype = {
  id: string;
  name: string;
  intro: string;
  examples: string;
  limit_title: string;
  limit_text: string;
  abilities: { nome: string; texto: string }[];
};

export async function listArchetypes(): Promise<Result<JluArchetype[]>> {
  const { data, error } = await supabase
    .from("jlu_archetypes")
    .select("id, name, intro, examples, limit_title, limit_text, abilities")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluArchetype[]);
}

// Biblioteca de origens
export type JluOrigin = {
  id: string;
  name: string;
  intro: string;
  kit: string[];
  kit_note: string;
  traits: { nome: string; texto: string }[];
};

export async function listOrigins(): Promise<Result<JluOrigin[]>> {
  const { data, error } = await supabase
    .from("jlu_origins")
    .select("id, name, intro, kit, kit_note, traits")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluOrigin[]);
}

// Bibliotecas de Conhecimentos e Traços
export type JluKnowledge = {
  id: string;
  name: string;
  intro: string;
  cost: number;
  abilities: { nome: string; texto: string }[];
};
export type JluTrait = {
  id: string;
  name: string;
  tier: "simples" | "intermediario" | "avancado";
  cost: number;
  prereq: string;
  body: string;
};

export async function listKnowledges(): Promise<Result<JluKnowledge[]>> {
  const { data, error } = await supabase
    .from("jlu_knowledges")
    .select("id, name, intro, cost, abilities")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluKnowledge[]);
}

export async function listTraits(): Promise<Result<JluTrait[]>> {
  const { data, error } = await supabase
    .from("jlu_traits")
    .select("id, name, tier, cost, prereq, body")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluTrait[]);
}

// Biblioteca de Limitações
export type JluLimitation = {
  id: string;
  name: string;
  kind: string;
  body: string;
};

export async function listLimitations(): Promise<Result<JluLimitation[]>> {
  const { data, error } = await supabase
    .from("jlu_limitations")
    .select("id, name, kind, body")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluLimitation[]);
}

// Biblioteca de Treinamentos Marciais
export type JluTrainingTech = { nome: string; tipo: string; texto: string };
export type JluTraining = {
  id: string;
  name: string;
  pax_per_grade: number;
  intro: string;
  grades: { grau: number; cost: number; techs: JluTrainingTech[] }[];
};

export async function listTrainings(): Promise<Result<JluTraining[]>> {
  const { data, error } = await supabase
    .from("jlu_trainings")
    .select("id, name, pax_per_grade, intro, grades")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluTraining[]);
}

// Biblioteca de Equipamentos
export type JluEquipment = {
  id: string;
  name: string;
  category: "arma" | "material" | "armadura" | "apetrecho";
  pax: number;
  body: string;
};

export async function listEquipment(): Promise<Result<JluEquipment[]>> {
  const { data, error } = await supabase
    .from("jlu_equipment")
    .select("id, name, category, pax, body")
    .order("ord");
  if (error) return fail(error);
  return ok((data ?? []) as unknown as JluEquipment[]);
}
