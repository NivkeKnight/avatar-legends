// Guarda "quem está logado" e o perfil dele, e entrega para o app inteiro.
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { fetchProfile, type Profile } from './api';

type Ctx = { session: Session | null; profile: Profile | null; loading: boolean };
const SessionContext = createContext<Ctx>({ session: null, profile: null, loading: true });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // 1) Descobre a sessão e acompanha logins/logouts.
  //    Regra do Supabase: este callback NÃO pode ser async nem chamar o banco.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // 2) Com usuário logado, busca o perfil (nome e se é mestre).
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    let cancelado = false;
    setLoading(true);
    fetchProfile(userId).then((p) => {
      if (cancelado) return;
      setProfile(p);
      setLoading(false);
    });
    return () => {
      cancelado = true;
    };
  }, [userId]);

  return <SessionContext.Provider value={{ session, profile, loading }}>{children}</SessionContext.Provider>;
}

export const useAuthSession = () => useContext(SessionContext);
