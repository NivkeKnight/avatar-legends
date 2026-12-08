// Jogador: uma campanha, com as fichas dela.
import { getCampaign, type Campaign } from "@/features/campanhas";
import {
  Btn,
  ErrorText,
  Heading,
  Muted,
  Screen,
  Title,
} from "@/features/components/ui";
import { createJlu, ListaJlu, listJlu, type JluListItem } from "@/features/jlu";
import { NpcsJogador } from "@/features/npcs";
import {
  CharacterList,
  listCharacters,
  type CharacterListItem,
} from "@/features/personagens";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
  type Href,
} from "expo-router";
import { useCallback, useState } from "react";

export default function CampanhaDoJogador() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [camp, setCamp] = useState<Campaign | null>(null);
  const [fichas, setFichas] = useState<CharacterListItem[]>([]);
  const [fichasJlu, setFichasJlu] = useState<JluListItem[]>([]);
  const [erro, setErro] = useState("");

  useFocusEffect(
    useCallback(() => {
      if (!id) return;
      (async () => {
        const [c, f] = await Promise.all([getCampaign(id), listCharacters(id)]);
        if (c.ok) setCamp(c.data);
        else setErro(c.error);
        if (f.ok) setFichas(f.data);
        else setErro(f.error);
        if (c.ok && c.data.system === "jlu") {
          const j = await listJlu(id);
          if (j.ok) setFichasJlu(j.data);
        }
      })();
    }, [id]),
  );

  async function criarJlu() {
    if (!id) return;
    const r = await createJlu(id);
    if (!r.ok) return setErro(r.error);
    router.push(`/jogador/jlu/${r.data}` as Href);
  }

  return (
    <Screen>
      <Btn
        label="‹ Voltar"
        variant="ghost"
        onPress={() => router.replace("/jogador" as Href)}
      />
      <Title>{camp?.title ?? "Campanha"}</Title>
      {!!camp?.description && <Muted>{camp.description}</Muted>}
      <ErrorText>{erro}</ErrorText>
      <Heading>Meu personagem</Heading>

      {camp?.system === "jlu" ? (
        <>
          <Btn label="+ Criar herói" onPress={criarJlu} />
          <ListaJlu
            itens={fichasJlu}
            onOpen={(f) => router.push(`/jogador/jlu/${f}` as Href)}
          />
        </>
      ) : (
        <>
          <Btn
            label="+ Criar personagem"
            onPress={() =>
              router.push(`/jogador/personagem/novo?campanha=${id}` as Href)
            }
          />
          <CharacterList
            itens={fichas}
            onOpen={(f) => router.push(`/jogador/personagem/${f}` as Href)}
          />
          {!!id && (
            <NpcsJogador
              campanhaId={id}
              fichas={fichas.map((f) => ({ id: f.id, name: f.name }))}
            />
          )}
        </>
      )}
    </Screen>
  );
}
