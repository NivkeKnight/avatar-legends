// Mestre: ficha de um NPC.
import { FichaNpc, getNpc } from '@/features/npcs';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';

export default function NpcDoMestre() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Voltar leva para a campanha do NPC.
  async function voltar() {
    const r = id ? await getNpc(id) : null;
    const camp = r && r.ok ? r.data.campaign_id : null;
    router.replace((camp ? `/mestre/campanha/${camp}` : '/mestre') as Href);
  }

  return id ? <FichaNpc id={id} onBack={voltar} /> : null;
}
