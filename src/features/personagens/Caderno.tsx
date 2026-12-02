// Caderno do jogador: blocos de anotação privados da ficha (só o dono vê).
import { Btn, Card, ErrorText, Field, Heading, Muted } from "@/components/ui";
import { confirmar } from "@/lib/confirm";
import { fail, ok, type Result } from "@/lib/result";
import { supabase } from "@/lib/supabase";
import { colors } from "@/theme";
import { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";

// Campo que salva sozinho 0,6 s depois de parar de digitar (e ao sair da tela).
// No celular o campo nem sempre "perde o foco" ao tocar em Voltar, então não dá para confiar só no onBlur.
export function CampoAuto({
  value,
  onSave,
  placeholder,
  multiline,
}: {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  const [v, setV] = useState(value);
  const atual = useRef(value); // último texto digitado
  const salvo = useRef(value); // último texto já enviado
  const envia = useRef(onSave);
  envia.current = onSave;

  const gravar = useCallback(() => {
    if (atual.current !== salvo.current) {
      salvo.current = atual.current;
      envia.current(atual.current);
    }
  }, []);

  useEffect(() => {
    // mudou de fora (ex.: recarregou)
    if (value !== salvo.current) {
      setV(value);
      atual.current = value;
      salvo.current = value;
    }
  }, [value]);
  useEffect(() => {
    const t = setTimeout(gravar, 600);
    return () => clearTimeout(t);
  }, [v, gravar]);
  useEffect(() => gravar, [gravar]); // ao sair da tela, grava o que faltou

  return (
    <Field
      value={v}
      onChangeText={(x) => {
        atual.current = x;
        setV(x);
      }}
      onBlur={gravar}
      placeholder={placeholder}
      multiline={multiline}
      style={
        multiline ? { minHeight: 160, textAlignVertical: "top" } : undefined
      }
    />
  );
}

type Nota = {
  id: string;
  character_id: string;
  title: string;
  content: string;
};

async function listar(charId: string): Promise<Result<Nota[]>> {
  const { data, error } = await supabase
    .from("character_notes")
    .select("id, character_id, title, content")
    .eq("character_id", charId)
    .order("created_at");
  if (error) return fail(error);
  return ok((data ?? []) as Nota[]);
}

export function Caderno({ charId }: { charId: string }) {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [aberta, setAberta] = useState<string | null>(null);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    const r = await listar(charId);
    if (r.ok) setNotas(r.data);
    else setErro(r.error);
  }, [charId]);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function nova() {
    const { data, error } = await supabase
      .from("character_notes")
      .insert({ character_id: charId })
      .select("id")
      .single();
    if (error) return setErro(fail(error).error);
    setErro("");
    await carregar();
    setAberta(data.id as string);
  }

  // Salva já na tela e depois no banco.
  async function salvar(
    n: Nota,
    patch: Partial<Pick<Nota, "title" | "content">>,
  ) {
    setNotas((l) => l.map((x) => (x.id === n.id ? { ...x, ...patch } : x)));
    const { error } = await supabase
      .from("character_notes")
      .update(patch)
      .eq("id", n.id);
    if (error) {
      setErro(fail(error).error);
      carregar();
    } else setErro("");
  }

  async function apagar(n: Nota) {
    if (!(await confirmar("Apagar este bloco?", "Apagar"))) return;
    const { error } = await supabase
      .from("character_notes")
      .delete()
      .eq("id", n.id);
    if (error) return setErro(fail(error).error);
    setAberta(null);
    carregar();
  }

  const nota = notas.find((n) => n.id === aberta);
  if (nota)
    return (
      <View style={{ gap: 10 }}>
        <Btn
          label="‹ Anotações"
          variant="ghost"
          onPress={() => setAberta(null)}
        />
        <ErrorText>{erro}</ErrorText>
        <CampoAuto
          value={nota.title}
          placeholder="Título"
          onSave={(v) => v.trim() && salvar(nota, { title: v.trim() })}
        />
        <CampoAuto
          multiline
          value={nota.content}
          placeholder="Escreva aqui..."
          onSave={(v) => salvar(nota, { content: v })}
        />
        <Muted>Só você vê. Salva sozinho enquanto você escreve.</Muted>
        <Btn
          label="Apagar bloco"
          variant="danger"
          onPress={() => apagar(nota)}
        />
      </View>
    );

  return (
    <View style={{ gap: 10 }}>
      <Heading>Minhas anotações ({notas.length})</Heading>
      <Muted>Só você vê estas anotações.</Muted>
      <ErrorText>{erro}</ErrorText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {notas.map((n) => (
          <Card key={n.id} onPress={() => setAberta(n.id)}>
            <View style={{ width: 160, minHeight: 60, gap: 2 }}>
              <Text
                numberOfLines={2}
                style={{ color: colors.accent, fontWeight: "700" }}
              >
                {n.title}
              </Text>
              <Text
                numberOfLines={3}
                style={{ color: colors.muted, fontSize: 12 }}
              >
                {n.content}
              </Text>
            </View>
          </Card>
        ))}
      </View>
      <Btn label="+ Novo bloco" variant="ghost" onPress={nova} />
    </View>
  );
}
