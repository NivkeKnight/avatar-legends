// Jogador: uma campanha, com as fichas dela.
import { Btn, ErrorText, Heading, Muted, Screen, Title } from '@/components/ui';
import { getCampaign, type Campaign } from '@/features/campanhas';
import { NpcsJogador } from '@/features/npcs';
import { CharacterList, listCharacters, type CharacterListItem } from '@/features/personagens';
import { useFocusEffect, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';

export default function CampanhaDoJogador() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [camp, setCamp] = useState<Campaign | null>(null);
  const [fichas, setFichas] = useState<CharacterListItem[]>([]);
  const [erro, setErro] = useState('');

  useFocusEffect(useCallback(() => {
    if (!id) return;
    (async () => {
      const [c, f] = await Promise.all([getCampaign(id), listCharacters(id)]);
      if (c.ok) setCamp(c.data); else setErro(c.error);
      if (f.ok) setFichas(f.data); else setErro(f.error);
    })();
  }, [id]));

  return (
    <Screen>
      <Btn label="‹ Voltar" variant="ghost" onPress={() => router.replace('/jogador' as Href)} />
      <Title>{camp?.title ?? 'Campanha'}</Title>
      {!!camp?.description && <Muted>{camp.description}</Muted>}
      <ErrorText>{erro}</ErrorText>
      <Heading>Meu personagem</Heading>
      <Btn label="+ Criar personagem" onPress={() => router.push(`/jogador/personagem/novo?campanha=${id}` as Href)} />
      <CharacterList itens={fichas} onOpen={(f) => router.push(`/jogador/personagem/${f}` as Href)} />
      {!!id && (
        <NpcsJogador campanhaId={id} fichas={fichas.map((f) => ({ id: f.id, name: f.name }))} />
      )}
    </Screen>
  );
}
