// Mestre: sessão e anotações.
import { FichaSessao, getSessao } from '@/features/sessoes';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';

export default function SessaoDoMestre() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Voltar leva para a campanha da sessão.
  async function voltar() {
    const r = id ? await getSessao(id) : null;
    const camp = r && r.ok ? r.data.campaign_id : null;
    router.replace((camp ? `/mestre/campanha/${camp}` : '/mestre') as Href);
  }

  return id ? <FichaSessao id={id} onBack={voltar} /> : null;
}