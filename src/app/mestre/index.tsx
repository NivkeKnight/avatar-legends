// Área do mestre: minhas campanhas.
import { Btn, Card, ErrorText, Field, Heading, Muted, Screen, Title } from '@/components/ui';
import { signOut, useAuthSession } from '@/features/auth';
import { createCampaign, listCampaigns, type Campaign } from '@/features/campanhas';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { colors } from '@/theme';

export default function MestreHome() {
  const router = useRouter();
  const { profile } = useAuthSession();
  const [campanhas, setCampanhas] = useState<Campaign[]>([]);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const r = await listCampaigns();
    if (r.ok) setCampanhas(r.data);
    else setErro(r.error);
  }, []);

  useFocusEffect(useCallback(() => { carregar(); }, [carregar]));

  async function criar() {
    setErro('');
    setSalvando(true);
    const r = await createCampaign({ title: titulo, description: descricao });
    setSalvando(false);
    if (!r.ok) return setErro(r.error);
    setTitulo('');
    setDescricao('');
    carregar();
  }

  return (
    <Screen>
      <Title>Mestre</Title>
      <Muted>Olá, {profile?.name ?? '...'}.</Muted>

      <Heading>Nova campanha</Heading>
      <Field placeholder="Nome da campanha" value={titulo} onChangeText={setTitulo} />
      <Field placeholder="Descrição (opcional)" value={descricao} onChangeText={setDescricao} multiline />
      <Btn label="Criar campanha" onPress={criar} loading={salvando} />
      <ErrorText>{erro}</ErrorText>

      <Heading>Minhas campanhas</Heading>
      {campanhas.length === 0 && <Muted>Nenhuma campanha ainda.</Muted>}
      {campanhas.map((c) => (
        <Card key={c.id} onPress={() => router.push(`/mestre/campanha/${c.id}` as Href)}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600' }}>{c.title}</Text>
          {!!c.description && <Muted>{c.description}</Muted>}
          <Muted>Código de convite: {c.invite_code}</Muted>
        </Card>
      ))}

      <Btn label="Sair" variant="ghost" onPress={() => signOut()} />
    </Screen>
  );
}
