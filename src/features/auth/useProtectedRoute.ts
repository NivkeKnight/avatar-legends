// Leva cada pessoa para a área certa. É só conforto de navegação:
// a segurança de verdade está na RLS do banco.
import { useRouter, useSegments, type Href } from 'expo-router';
import { useEffect } from 'react';
import { useAuthSession } from './SessionProvider';

export function useProtectedRoute() {
  const { session, profile, loading } = useAuthSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const area = segments[0] as string | undefined; // '(auth)', 'mestre', 'jogador' ou undefined (raiz)

    if (!session) {
      if (area !== '(auth)') router.replace('/(auth)/login' as Href);
      return;
    }

    const destino = profile?.is_master ? 'mestre' : 'jogador';
    if (area !== destino) router.replace(`/${destino}` as Href);
  }, [loading, session, profile, segments, router]);
}
