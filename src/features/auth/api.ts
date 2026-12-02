// Cadastro, login, logout e leitura do perfil.
import { supabase } from '@/lib/supabase';

export type Profile = { id: string; name: string; is_master: boolean };
export type AuthResult = { ok: true; needsEmailConfirmation?: boolean } | { ok: false; error: string };

function traduz(msg: string, code?: string): string {
  if (/invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos.';
  if (/already registered|already been registered/i.test(msg)) return 'Esse e-mail já tem conta. Use "Entrar".';
  if (code === 'over_email_send_rate_limit' || /rate limit|too many/i.test(msg)) return 'Muitas tentativas. Espere alguns minutos.';
  if (/password/i.test(msg) && /(least|short|characters)/i.test(msg)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (/email/i.test(msg) && /invalid/i.test(msg)) return 'E-mail inválido.';
  if (/fetch|network/i.test(msg)) return 'Sem conexão. Tente novamente.';
  return msg || 'Algo deu errado.';
}

export async function signUp(input: { email: string; password: string; name: string }): Promise<AuthResult> {
  const name = input.name.trim();
  if (name.length < 1) return { ok: false, error: 'Informe o seu nome.' };
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: { data: { name } },   // o trigger do banco cria o perfil com esse nome
  });
  if (error) return { ok: false, error: traduz(error.message, error.code) };
  // Sem sessão = o projeto exige confirmar o e-mail antes de entrar.
  return { ok: true, needsEmailConfirmation: !data.session };
}

export async function signIn(input: { email: string; password: string }): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword({
    email: input.email.trim(),
    password: input.password,
  });
  if (error) return { ok: false, error: traduz(error.message, error.code) };
  return { ok: true };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, is_master')
    .eq('id', userId)
    .maybeSingle();
  if (error) return null;
  return data as Profile | null;
}
