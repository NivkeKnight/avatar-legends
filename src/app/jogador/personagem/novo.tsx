import { CriarPersonagem } from '@/features/personagens';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';

export default function NovoPersonagem() {
  const router = useRouter();
  const { campanha } = useLocalSearchParams<{ campanha: string }>();
  return (
    <CriarPersonagem
      campaignId={campanha}
      onCancel={() => router.replace(`/jogador/campanha/${campanha}` as Href)}
      onCreated={(id) => router.replace(`/jogador/personagem/${id}` as Href)}
    />
  );
}
