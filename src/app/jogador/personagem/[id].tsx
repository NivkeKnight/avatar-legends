import { FichaPersonagem } from '@/features/personagens';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function FichaDoJogador() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FichaPersonagem id={id} onBack={() => (router.canGoBack() ? router.back() : router.replace('/jogador'))} />;
}
