import { FichaJlu } from '@/features/jlu';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function FichaJluMestre() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FichaJlu id={id} onBack={() => (router.canGoBack() ? router.back() : router.replace('/mestre'))} />;
}
