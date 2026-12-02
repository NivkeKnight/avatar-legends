// Sessões da campanha e anotações privadas do mestre (a RLS já garante quem vê o quê).
import { fail, ok, type Result } from "@/lib/result";
import { supabase } from "@/lib/supabase";

export type Sessao = {
  id: string;
  campaign_id: string;
  title: string;
  session_date: string;
  created_at: string;
};
export type Anotacao = {
  id: string;
  session_id: string;
  content: string;
  created_at: string;
};

const COLS = "id, campaign_id, title, session_date, created_at";

export async function listSessoes(
  campaignId: string,
): Promise<Result<Sessao[]>> {
  const { data, error } = await supabase
    .from("sessions")
    .select(COLS)
    .eq("campaign_id", campaignId)
    .order("session_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) return fail(error);
  return ok((data ?? []) as Sessao[]);
}

export async function getSessao(id: string): Promise<Result<Sessao>> {
  const { data, error } = await supabase
    .from("sessions")
    .select(COLS)
    .eq("id", id)
    .maybeSingle();
  if (error) return fail(error);
  if (!data) return { ok: false, error: "Sessão não encontrada." };
  return ok(data as Sessao);
}

export async function createSessao(
  campaignId: string,
  title: string,
): Promise<Result<Sessao>> {
  const t = title.trim();
  if (!t) return { ok: false, error: "Informe o título da sessão." };
  const { data, error } = await supabase
    .from("sessions")
    .insert({ campaign_id: campaignId, title: t })
    .select(COLS)
    .single();
  if (error) return fail(error);
  return ok(data as Sessao);
}

export async function updateSessao(
  id: string,
  patch: Partial<Pick<Sessao, "title" | "session_date">>,
): Promise<Result> {
  const { error } = await supabase.from("sessions").update(patch).eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function deleteSessao(id: string): Promise<Result> {
  const { error } = await supabase.from("sessions").delete().eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function listAnotacoes(
  sessionId: string,
): Promise<Result<Anotacao[]>> {
  const { data, error } = await supabase
    .from("session_notes")
    .select("id, session_id, content, created_at")
    .eq("session_id", sessionId)
    .order("created_at");
  if (error) return fail(error);
  return ok((data ?? []) as Anotacao[]);
}

// master_id é preenchido pelo próprio banco.
export async function addAnotacao(
  sessionId: string,
  content: string,
): Promise<Result<Anotacao>> {
  const c = content.trim();
  if (!c) return { ok: false, error: "Escreva algo na anotação." };
  const { data, error } = await supabase
    .from("session_notes")
    .insert({ session_id: sessionId, content: c })
    .select("id, session_id, content, created_at")
    .single();
  if (error) return fail(error);
  return ok(data as Anotacao);
}

export async function updateAnotacao(
  id: string,
  content: string,
): Promise<Result> {
  const c = content.trim();
  if (!c)
    return {
      ok: false,
      error: "A anotação não pode ficar vazia (use Apagar).",
    };
  const { error } = await supabase
    .from("session_notes")
    .update({ content: c })
    .eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}

export async function deleteAnotacao(id: string): Promise<Result> {
  const { error } = await supabase.from("session_notes").delete().eq("id", id);
  if (error) return fail(error);
  return ok(undefined);
}
