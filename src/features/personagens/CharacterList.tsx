// Lista de fichas da campanha (usada na tela do mestre e do jogador).
// Cada ficha mostra a foto pequena do personagem, quando tem.
import { Card, Heading, Muted } from "@/features/components/ui";
import { supabase } from "@/lib/supabase";
import { colors } from "@/theme";
import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import type { CharacterListItem } from "./types";

const FOTO = 64;

export function CharacterList({
  itens,
  onOpen,
}: {
  itens: CharacterListItem[];
  onOpen: (id: string) => void;
}) {
  // links temporários das fotos (um pedido só para a lista toda)
  const [fotos, setFotos] = useState<Record<string, string>>({});
  const chave = itens.map((c) => c.portrait_path ?? "").join("|");

  useEffect(() => {
    const paths = itens.map((c) => c.portrait_path).filter(Boolean) as string[];
    if (!paths.length) {
      setFotos({});
      return;
    }
    let vivo = true;
    supabase.storage
      .from("retratos")
      .createSignedUrls(paths, 3600)
      .then(({ data }) => {
        if (!vivo) return;
        const m: Record<string, string> = {};
        (data ?? []).forEach((d) => {
          if (d.path && d.signedUrl) m[d.path] = d.signedUrl;
        });
        setFotos(m);
      });
    return () => {
      vivo = false;
    };
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Heading>Fichas ({itens.length})</Heading>
      {itens.length === 0 && <Muted>Nenhuma ficha ainda.</Muted>}
      {itens.map((c) => {
        const uri = c.portrait_path ? fotos[c.portrait_path] : undefined;
        return (
          <Card key={c.id} onPress={() => onOpen(c.id)}>
            <View
              style={{ flexDirection: "row", gap: 12, alignItems: "center" }}
            >
              <View
                style={{
                  width: FOTO,
                  height: FOTO,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: "#1d1611",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {uri ? (
                  <Image
                    source={{ uri }}
                    resizeMode="cover"
                    style={{ width: FOTO, height: FOTO }}
                  />
                ) : (
                  <Text style={{ color: colors.muted, fontSize: 22 }}>
                    {c.name.charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 17,
                    fontWeight: "600",
                  }}
                >
                  {c.name}
                </Text>
                <Muted>
                  {c.playbook_name} · jogador: {c.player_name}
                </Muted>
              </View>
            </View>
          </Card>
        );
      })}
    </>
  );
}
