// Foto do personagem: o dono escolhe uma imagem, o app reduz (máx. 480px) e envia.
// Funciona no navegador (site e celular). Fica no bucket privado "retratos".
import { supabase } from "@/lib/supabase";
import { colors } from "@/theme";
import { useEffect, useState } from "react";
import { Image, Platform, Pressable, Text, View } from "react-native";

const BUCKET = "retratos";

// Reduz a imagem para no máximo `max` pixels e converte para JPEG (fica leve).
function reduzir(file: File, max = 480): Promise<Blob> {
  return new Promise((ok, falha) => {
    const doc = (globalThis as any).document;
    const url = URL.createObjectURL(file);
    const img = new (globalThis as any).Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = doc.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(
        (b: Blob | null) =>
          b ? ok(b) : falha(new Error("Não deu para ler a imagem.")),
        "image/jpeg",
        0.82,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      falha(new Error("Imagem inválida."));
    };
    img.src = url;
  });
}

export function Retrato({
  charId,
  pode,
  tamanho = 140,
}: {
  charId: string;
  pode: boolean;
  tamanho?: number;
}) {
  const [path, setPath] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  // lê o caminho da foto
  useEffect(() => {
    let vivo = true;
    (async () => {
      const { data } = await supabase
        .from("characters")
        .select("portrait_path")
        .eq("id", charId)
        .maybeSingle();
      if (vivo) setPath((data as any)?.portrait_path ?? null);
    })();
    return () => {
      vivo = false;
    };
  }, [charId]);

  // gera o link temporário (1h) para mostrar a foto
  useEffect(() => {
    if (!path) {
      setUrl(null);
      return;
    }
    let vivo = true;
    supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (vivo) setUrl(data?.signedUrl ?? null);
      });
    return () => {
      vivo = false;
    };
  }, [path]);

  function escolher() {
    if (Platform.OS !== "web") {
      setErro("Por enquanto, envie a foto pelo site.");
      return;
    }
    const doc = (globalThis as any).document;
    const inp = doc.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (f) enviar(f);
    };
    inp.click();
  }

  async function enviar(f: File) {
    setOcupado(true);
    setErro("");
    try {
      const blob = await reduzir(f);
      const novo = `${charId}/${Date.now()}.jpg`; // nome novo evita foto antiga em cache
      const up = await supabase.storage
        .from(BUCKET)
        .upload(novo, blob, { contentType: "image/jpeg" });
      if (up.error) throw up.error;
      const { error } = await supabase
        .from("characters")
        .update({ portrait_path: novo } as never)
        .eq("id", charId);
      if (error) throw error;
      if (path) await supabase.storage.from(BUCKET).remove([path]); // apaga a antiga
      setPath(novo);
    } catch (e: any) {
      setErro(e?.message ?? "Não deu para enviar a foto.");
    } finally {
      setOcupado(false);
    }
  }

  async function tirar() {
    if (!path) return;
    setOcupado(true);
    setErro("");
    const { error } = await supabase
      .from("characters")
      .update({ portrait_path: null } as never)
      .eq("id", charId);
    if (error) setErro(error.message);
    else {
      await supabase.storage.from(BUCKET).remove([path]);
      setPath(null);
    }
    setOcupado(false);
  }

  return (
    <View style={{ gap: 6, alignItems: "flex-start" }}>
      <Pressable
        disabled={!pode || ocupado}
        onPress={escolher}
        style={{
          width: tamanho,
          height: tamanho,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: "#1d1611",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {url ? (
          <Image
            source={{ uri: url }}
            resizeMode="cover"
            style={{ width: tamanho, height: tamanho }}
          />
        ) : (
          <Text
            style={{
              color: colors.muted,
              fontSize: 13,
              textAlign: "center",
              padding: 8,
            }}
          >
            {pode ? (ocupado ? "Enviando…" : "+ Foto") : "Sem foto"}
          </Text>
        )}
      </Pressable>
      {pode && !!url && (
        <View style={{ flexDirection: "row", gap: 14 }}>
          <Text
            onPress={escolher}
            style={{ color: colors.accent, fontSize: 13 }}
          >
            {ocupado ? "Enviando…" : "Trocar"}
          </Text>
          <Text onPress={tirar} style={{ color: colors.muted, fontSize: 13 }}>
            Remover
          </Text>
        </View>
      )}
      {!!erro && (
        <Text style={{ color: colors.danger, fontSize: 12 }}>{erro}</Text>
      )}
    </View>
  );
}
