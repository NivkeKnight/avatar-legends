// Área do jogador: entrar numa campanha pelo código e ver as campanhas em que joga.
import { signOut, useAuthSession } from "@/features/auth";
import {
    joinCampaign,
    leaveCampaign,
    listCampaigns,
    type Campaign,
} from "@/features/campanhas";
import {
    Btn,
    Card,
    ErrorText,
    Field,
    Heading,
    Muted,
    Screen,
    Title,
} from "@/features/components/ui";
import { confirmar } from "@/lib/confirm";
import { colors } from "@/theme";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import { useCallback, useState } from "react";
import { Text } from "react-native";

export default function JogadorHome() {
  const router = useRouter();
  const { profile, session } = useAuthSession();
  const [campanhas, setCampanhas] = useState<Campaign[]>([]);
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  const carregar = useCallback(async () => {
    const r = await listCampaigns();
    if (r.ok) setCampanhas(r.data);
    else setErro(r.error);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  async function entrar() {
    setErro("");
    setEntrando(true);
    const r = await joinCampaign(codigo);
    setEntrando(false);
    if (!r.ok) return setErro(r.error);
    setCodigo("");
    carregar();
  }

  async function sair(c: Campaign) {
    const userId = session?.user.id;
    if (!userId) return;
    if (!(await confirmar(`Sair da campanha "${c.title}"?`, "Sair"))) return;
    const r = await leaveCampaign(c.id, userId);
    if (!r.ok) return setErro(r.error);
    carregar();
  }

  return (
    <Screen>
      <Title>Jogador</Title>
      <Muted>Olá, {profile?.name ?? "..."}.</Muted>

      <Heading>Entrar numa campanha</Heading>
      <Field
        placeholder="Código de convite"
        value={codigo}
        onChangeText={setCodigo}
        autoCapitalize="characters"
        onSubmitEditing={entrar}
      />
      <Btn label="Entrar" onPress={entrar} loading={entrando} />
      <ErrorText>{erro}</ErrorText>

      <Heading>Minhas campanhas</Heading>
      {campanhas.length === 0 && (
        <Muted>Você ainda não está em nenhuma campanha.</Muted>
      )}
      {campanhas.map((c) => (
        <Card
          key={c.id}
          onPress={() => router.push(`/jogador/campanha/${c.id}` as Href)}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "600" }}>
            {c.title}
          </Text>
          {!!c.description && <Muted>{c.description}</Muted>}
          <Text onPress={() => sair(c)} style={{ color: colors.danger }}>
            Sair da campanha
          </Text>
        </Card>
      ))}

      <Btn label="Sair da conta" variant="ghost" onPress={() => signOut()} />
    </Screen>
  );
}
