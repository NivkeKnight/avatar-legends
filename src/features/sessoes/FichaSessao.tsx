// Mestre: um bloco de anotação (título + texto grande). Salva sozinho ao sair do campo.
import { Btn, ErrorText, Screen } from "@/features/components/ui";
import { SaveField } from "@/features/personagens/widgets";
import { confirmar } from "@/lib/confirm";
import { useCallback, useEffect, useState } from "react";
import {
    addAnotacao,
    deleteAnotacao,
    deleteSessao,
    getSessao,
    listAnotacoes,
    updateAnotacao,
    updateSessao,
    type Anotacao,
    type Sessao,
} from "./api";

export function FichaSessao({
  id,
  onBack,
}: {
  id: string;
  onBack: () => void;
}) {
  const [s, setS] = useState<Sessao | null>(null);
  const [nota, setNota] = useState<Anotacao | null>(null); // o texto do bloco
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    const [a, b] = await Promise.all([getSessao(id), listAnotacoes(id)]);
    if (a.ok) setS(a.data);
    else setErro(a.error);
    if (b.ok) setNota(b.data[0] ?? null);
  }, [id]);
  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvarTitulo(v: string) {
    if (!v.trim()) return;
    const r = await updateSessao(id, { title: v.trim() });
    if (!r.ok) return setErro(r.error);
    setErro("");
    carregar();
  }

  // Texto vazio apaga a nota; o primeiro texto cria a nota.
  async function salvarTexto(v: string) {
    if (!nota && !v.trim()) return;
    const r = nota
      ? v.trim()
        ? await updateAnotacao(nota.id, v)
        : await deleteAnotacao(nota.id)
      : await addAnotacao(id, v);
    if (!r.ok) setErro(r.error);
    else setErro("");
    carregar();
  }

  async function apagar() {
    if (!(await confirmar("Apagar este bloco?", "Apagar"))) return;
    const r = await deleteSessao(id);
    if (!r.ok) return setErro(r.error);
    onBack();
  }

  if (!s)
    return (
      <Screen>
        <Btn label="‹ Voltar" variant="ghost" onPress={onBack} />
        <ErrorText>{erro}</ErrorText>
      </Screen>
    );

  return (
    <Screen>
      <Btn label="‹ Voltar" variant="ghost" onPress={onBack} />
      <ErrorText>{erro}</ErrorText>
      <SaveField value={s.title} onSave={salvarTitulo} placeholder="Título" />
      <SaveField multiline value={nota?.content ?? ""} onSave={salvarTexto} />
      <Btn label="Apagar bloco" variant="danger" onPress={apagar} />
    </Screen>
  );
}
