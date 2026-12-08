// Lista de fichas do JLU da campanha (jogador e mestre).
import { Card, Heading, Muted } from "@/features/components/ui";
import { colors } from "@/theme";
import { Text } from "react-native";
import type { JluListItem } from "./api";
import { TIERS, type TierKey } from "./data";

export function ListaJlu({
  itens,
  onOpen,
}: {
  itens: JluListItem[];
  onOpen: (id: string) => void;
}) {
  return (
    <>
      <Heading>Fichas ({itens.length})</Heading>
      {itens.length === 0 && <Muted>Nenhuma ficha ainda.</Muted>}
      {itens.map((c) => (
        <Card key={c.id} onPress={() => onOpen(c.id)}>
          <Text style={{ color: colors.text, fontSize: 17, fontWeight: "600" }}>
            {c.name}
          </Text>
          <Muted>
            Tier {c.tier} · {TIERS[c.tier as TierKey]?.nome ?? ""} · jogador:{" "}
            {c.player_name}
          </Muted>
        </Card>
      ))}
    </>
  );
}
