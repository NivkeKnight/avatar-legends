// Corações de relação (0 a 5) e a tabela "fichas x corações" de um NPC.
import { Muted } from "@/features/components/ui";
import { colors } from "@/theme";
import { Pressable, Text, View } from "react-native";
import type { NpcRel } from "./types";

export function Coracoes({
  value,
  total = 5,
  onChange,
  disabled,
  tamanho = 30,
}: {
  value: number;
  total?: number;
  onChange?: (n: number) => void;
  disabled?: boolean;
  tamanho?: number;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {Array.from({ length: total }, (_, i) => {
        const cheio = i < value;
        return (
          <Pressable
            key={i}
            disabled={disabled || !onChange}
            // tocar no último coração cheio tira ele
            onPress={() => onChange?.(cheio && i === value - 1 ? i : i + 1)}
          >
            {/* No celular o ♥ vira emoji vermelho e ignora a cor; por isso usamos dois emojis diferentes */}
            <Text
              style={{
                fontSize: tamanho,
                lineHeight: tamanho + 6,
                opacity: cheio ? 1 : 0.55,
              }}
            >
              {cheio ? "❤️" : "🤍"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type Ficha = { id: string; name: string };

// Uma linha por ficha da campanha: nome + corações.
export function RelacoesNpc({
  fichas,
  rels,
  npcId,
  onSet,
  editavel,
}: {
  fichas: Ficha[];
  rels: NpcRel[];
  npcId: string;
  editavel?: boolean;
  onSet?: (characterId: string, n: number) => void;
}) {
  if (!fichas.length)
    return <Muted>Ainda não há personagens na campanha.</Muted>;
  return (
    <View style={{ gap: 6 }}>
      {fichas.map((f) => {
        const r = rels.find(
          (x) => x.npc_id === npcId && x.character_id === f.id,
        );
        return (
          <View
            key={f.id}
            style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
          >
            <Text
              style={{ color: colors.text, fontSize: 16, width: 110 }}
              numberOfLines={1}
            >
              {f.name}
            </Text>
            <Coracoes
              value={r?.hearts ?? 0}
              disabled={!editavel}
              onChange={editavel ? (n) => onSet?.(f.id, n) : undefined}
            />
          </View>
        );
      })}
    </View>
  );
}
