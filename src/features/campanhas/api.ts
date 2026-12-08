// Campanhas, convite e membros. Quem decide o que cada pessoa vê é a RLS do banco.
import { fail, ok, type Result } from "@/lib/result";
import { supabase } from "@/lib/supabase";
import type { Campaign, CampaignMember } from "./types";

const COLS =
  "id, master_id, title, description, invite_code, created_at, updated_at, system";

// Campanhas que eu mestro OU em que eu jogo (a RLS filtra sozinha).
export async function listCampaigns(): Promise<Result<Campaign[]>> {
  const { data, error } = await supabase
    .from("campaigns")
    .select(COLS)
    .order("created_at", { ascending: false });
  if (error) return fail(error);
  return ok((data ?? []) as Campaign[]);
}

export async function getCampaign(id: string): Promise<Result<Campaign>> {
  const { data, error } = await supabase
    .from("campaigns")
    .select(COLS)
    .eq("id", id)
    .maybeSingle();
  if (error) return fail(error);
  if (!data) return { ok: false, error: "Campanha não encontrada." };
  return ok(data as Campaign);
}

// master_id e invite_code são preenchidos pelo próprio banco.
export async function createCampaign(input: {
  title: string;
  description?: string;
  system?: "avatar" | "jlu";
}): Promise<Result<Campaign>> {
  const title = input.title.trim();
  if (title.length < 2)
    return { ok: false, error: "Informe o nome da campanha (mín. 2 letras)." };
  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      title,
      description: input.description?.trim() || null,
      system: input.system ?? "avatar",
    })
    .select(COLS)
    .single();
  if (error) return fail(error);
  return ok(data as Campaign);
}

export async function deleteCampaign(id: string): Promise<Result> {
  const { error } = await supabase.from("campaigns").delete().eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

// Jogador entra pelo código (função segura no banco).
export async function joinCampaign(code: string): Promise<Result<string>> {
  const clean = code.trim();
  if (!clean) return { ok: false, error: "Informe o código de convite." };
  const { data, error } = await supabase.rpc("join_campaign", {
    p_code: clean,
  });
  if (error) return fail(error);
  return ok(data as string);
}

// Lista de jogadores com o nome de cada um.
export async function listMembers(
  campaignId: string,
): Promise<Result<CampaignMember[]>> {
  const { data, error } = await supabase
    .from("campaign_members")
    .select("id, campaign_id, player_id, created_at")
    .eq("campaign_id", campaignId)
    .order("created_at", { ascending: true });
  if (error) return fail(error);

  const rows = (data ?? []) as Omit<CampaignMember, "player_name">[];
  if (rows.length === 0) return ok([]);

  const { data: profs } = await supabase
    .from("profiles")
    .select("id, name")
    .in(
      "id",
      rows.map((r) => r.player_id),
    );
  const nomes = new Map(
    (profs ?? []).map((p) => [p.id as string, p.name as string]),
  );
  return ok(
    rows.map((r) => ({
      ...r,
      player_name: nomes.get(r.player_id) ?? "Jogador",
    })),
  );
}

// Mestre remove um jogador; o jogador também usa isto para sair (a RLS permite os dois).
export async function removeMember(memberId: string): Promise<Result> {
  const { error } = await supabase
    .from("campaign_members")
    .delete()
    .eq("id", memberId);
  if (error) return fail(error);
  return ok(undefined);
}

// Jogador sai da campanha (apaga a própria linha em campaign_members).
export async function leaveCampaign(
  campaignId: string,
  playerId: string,
): Promise<Result> {
  const { error } = await supabase
    .from("campaign_members")
    .delete()
    .eq("campaign_id", campaignId)
    .eq("player_id", playerId);
  if (error) return fail(error);
  return ok(undefined);
}
