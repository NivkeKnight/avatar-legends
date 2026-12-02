// Mestre: uma campanha (código de convite, jogadores, apagar).
import {
  Btn,
  Card,
  ErrorText,
  Heading,
  Muted,
  Screen,
  Title,
} from "@/components/ui";
import {
  deleteCampaign,
  getCampaign,
  listMembers,
  removeMember,
  type Campaign,
  type CampaignMember,
} from "@/features/campanhas";
import { NpcsMestre } from "@/features/npcs";
import {
  CharacterList,
  listCharacters,
  type CharacterListItem,
} from "@/features/personagens";
import { SessoesMestre } from "@/features/sessoes";
import { confirmar } from "@/lib/confirm";
import { colors } from "@/theme";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
  type Href,
} from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
export default function CampanhaDoMestre() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [campanha, setCampanha] = useState<Campaign | null>(null);
  const [membros, setMembros] = useState<CampaignMember[]>([]);
  const [fichas, setFichas] = useState<CharacterListItem[]>([]);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    if (!id) return;
    const [c, m, f] = await Promise.all([
      getCampaign(id),
      listMembers(id),
      listCharacters(id),
    ]);
    if (f.ok) setFichas(f.data);
    setErro("");
    if (c.ok) setCampanha(c.data);
    else setErro(c.error);
    if (m.ok) setMembros(m.data);
    else setErro((e) => e || m.error);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  async function remover(m: CampaignMember) {
    if (!(await confirmar(`Remover ${m.player_name} da campanha?`, "Remover")))
      return;
    const r = await removeMember(m.id);
    if (!r.ok) return setErro(r.error);
    carregar();
  }

  async function apagar() {
    if (!id) return;
    if (
      !(await confirmar(
        "Apagar esta campanha? Fichas e sessões dela também serão apagadas.",
        "Apagar",
      ))
    )
      return;
    const r = await deleteCampaign(id);
    if (!r.ok) return setErro(r.error);
    router.replace("/mestre" as Href);
  }

  return (
    <Screen>
      <Btn
        label="‹ Voltar"
        variant="ghost"
        onPress={() => router.replace("/mestre" as Href)}
      />
      <Title>{campanha?.title ?? "Campanha"}</Title>
      {!!campanha?.description && <Muted>{campanha.description}</Muted>}
      <ErrorText>{erro}</ErrorText>

      <Card>
        <Muted>Código de convite (passe aos jogadores)</Muted>
        <Text
          selectable
          style={{
            color: colors.text,
            fontSize: 30,
            fontWeight: "700",
            letterSpacing: 6,
          }}
        >
          {campanha?.invite_code ?? "--------"}
        </Text>
      </Card>

      <Heading>Jogadores ({membros.length})</Heading>
      {membros.length === 0 && <Muted>Ninguém entrou ainda.</Muted>}
      {membros.map((m) => (
        <Card key={m.id}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: colors.text, fontSize: 16 }}>
              {m.player_name}
            </Text>
            <Text onPress={() => remover(m)} style={{ color: colors.danger }}>
              Remover
            </Text>
          </View>
        </Card>
      ))}

      <CharacterList
        itens={fichas}
        onOpen={(f) => router.push(`/mestre/personagem/${f}` as Href)}
      />
      {!!id && (
        <SessoesMestre
          campanhaId={id}
          onOpen={(s) => router.push(`/mestre/sessao/${s}` as Href)}
        />
      )}
      {!!id && (
        <NpcsMestre
          campanhaId={id}
          onOpen={(n) => router.push(`/mestre/npc/${n}` as Href)}
        />
      )}

      <Btn label="Apagar campanha" variant="danger" onPress={apagar} />
    </Screen>
  );
}
