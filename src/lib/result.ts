// Toda chamada ao banco devolve { ok: true, data } ou { ok: false, error }.
// Assim as telas tratam sucesso e erro sempre do mesmo jeito.
export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

export const ok = <T,>(data: T): Result<T> => ({ ok: true, data });

// Traduz erros comuns do Supabase para português.
export function fail(error: { message?: string; code?: string } | null | undefined): { ok: false; error: string } {
  const code = error?.code;
  const msg = error?.message ?? '';
  if (code === '42501') return { ok: false, error: 'Você não tem permissão para fazer isso.' };
  if (code === '23505') return { ok: false, error: 'Esse registro já existe.' };
  if (code === 'P0002') return { ok: false, error: 'Código de convite inválido.' };
  if (/fetch|network/i.test(msg)) return { ok: false, error: 'Sem conexão. Tente novamente.' };
  return { ok: false, error: msg || 'Algo deu errado.' };
}
