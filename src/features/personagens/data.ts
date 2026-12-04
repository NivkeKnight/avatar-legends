// Listas fixas das regras (nomes de exibição).
import type { Cap } from "./types";

export const CAPS: {
  key: Cap;
  col: "creativity" | "focus" | "harmony" | "passion";
  label: string;
}[] = [
  { key: "criatividade", col: "creativity", label: "Criatividade" },
  { key: "foco", col: "focus", label: "Foco" },
  { key: "harmonia", col: "harmony", label: "Harmonia" },
  { key: "paixao", col: "passion", label: "Paixão" },
];

export const TREINAMENTOS = [
  { key: "agua", label: "Água" },
  { key: "terra", label: "Terra" },
  { key: "fogo", label: "Fogo" },
  { key: "ar", label: "Ar" },
  { key: "armas", label: "Armas" },
  { key: "tecnologia", label: "Tecnologia" },
];

export const ANTECEDENTES = [
  { key: "militar", label: "Militar" },
  { key: "fora_da_lei", label: "Fora da lei" },
  { key: "urbano", label: "Urbano" },
  { key: "monastico", label: "Monástico" },
  { key: "privilegiado", label: "Privilegiado" },
  { key: "vida_no_campo", label: "Vida no campo" },
];

export const STATUS_POS = [
  { key: "empoderado", label: "Empoderado" },
  { key: "favorecido", label: "Favorecido" },
  { key: "inspirado", label: "Inspirado" },
  { key: "preparado", label: "Preparado" },
];
export const STATUS_NEG = [
  { key: "atrapalhado", label: "Atrapalhado" },
  { key: "enrascado", label: "Enrascado" },
  { key: "imobilizado", label: "Imobilizado" },
  { key: "zonzo", label: "Zonzo" },
];

export const ABORDAGENS = [
  { key: "defender_manobrar", label: "Defender & Manobrar" },
  { key: "avancar_atacar", label: "Avançar & Atacar" },
  { key: "evadir_observar", label: "Evadir & Observar" },
];

export const CATEGORIAS_TECNICA = [
  { key: "universal", label: "Universais" },
  { key: "agua", label: "Dobra de Água" },
  { key: "terra", label: "Dobra de Terra" },
  { key: "fogo", label: "Dobra de Fogo" },
  { key: "ar", label: "Dobra de Ar" },
  { key: "armas", label: "Armas" },
  { key: "tecnologia", label: "Tecnologia" },
];

export const NIVEL_TECNICA = ["", "Aprendida", "Praticada", "Dominada"];

export const PERGUNTAS_CRESCIMENTO = [
  "Você aprendeu algo empolgante, desafiador ou complicado sobre o mundo?",
  "Você impediu uma grande ameaça ou resolveu um problema da comunidade?",
  "Você ajudou a guiar um camarada para o equilíbrio ou terminou a sessão em seu centro de equilíbrio?",
];

export const AVANCOS = [
  {
    key: "movimento_manual",
    label: "Aprender um novo movimento do seu manual",
  },
  {
    key: "movimento_outro",
    label: "Aprender um novo movimento de outro manual",
  },
  { key: "capacidade", label: "Aumentar uma capacidade em +1 (máximo +2)" },
  { key: "centro", label: "Ajustar seu centro em um passo" },
  { key: "momento", label: "Desbloquear seu Momento de Equilíbrio" },
];

export const rotulo = (
  lista: { key: string; label: string }[],
  key: string | null,
) => lista.find((i) => i.key === key)?.label ?? "";

// O que cada status faz (aparece ao passar o mouse sobre o nome).
export const STATUS_DESC: Record<string, string> = {
  empoderado:
    "Suas habilidades estão naturalmente mais fortes no momento: remova 1-fadiga ao final de cada troca.",
  favorecido:
    "Você foi agraciado pelas circunstâncias: escolha uma técnica adicional básica ou dominada na próxima troca, mesmo que role uma falha.",
  inspirado:
    "Você está pronto para lutar por algo. Remova Inspirado para mudar seu equilíbrio em direção a um princípio de sua escolha.",
  preparado:
    "Remova Preparado para adicionar +1 a uma rolagem apropriada (após rolar os dados) ou para evitar marcar uma condição.",
  atrapalhado:
    "Você está desacelerado ou com a coordenação motora prejudicada: marque 1-fadiga ou pegue -2 para ações físicas.",
  enrascado:
    "Você está em grave perigo: marque 1-fadiga a cada período de poucos segundos (ou a cada troca) até que você se liberte.",
  imobilizado:
    "Você está completamente indefeso e precisa marcar uma combinação de três condições ou níveis de fadiga para escapar (ex.: 2 condições e 1-fadiga, 3-fadiga, 3 condições).",
  zonzo:
    "Você foi pego desprevenido e não consegue agir ou responder por alguns segundos até que se recupere.",
};

// Técnicas básicas (3 por abordagem) e a rolagem do movimento de postura.
export const TECNICAS_BASICAS: Record<
  string,
  { nome: string; regra: string }[]
> = {
  defender_manobrar: [
    {
      nome: "Preparar",
      regra:
        "Marque 1-fadiga para preparar a si ou ao ambiente, impondo ou removendo um status apropriado a você ou aos personagens próximos.",
    },
    {
      nome: "Retaliar",
      regra:
        "Se fortalecer para aguentar os golpes deles. Cada vez que um inimigo infligir fadiga, uma condição ou alterar seu equilíbrio nesta troca, inflija 1-fadiga nesse inimigo.",
    },
    {
      nome: "Tomar uma Posição",
      regra:
        "Se mova para um novo local. Engaje ou desengaje um oponente, supere um obstáculo ou perigo, estabeleça uma posição vantajosa ou escape da cena. Qualquer oponente engajado com você pode marcar 1-fadiga para bloquear essa técnica.",
    },
  ],
  avancar_atacar: [
    {
      nome: "Golpear",
      regra:
        "Golpeie um oponente ao seu alcance, forçando-o a marcar 2-fadiga, marcar uma condição ou mudar seu equilíbrio para longe do centro, à escolha dele. Marque 1-fadiga para escolher fustigar ele com seus golpes, forçando-o a marcar 2-fadiga, ou ataque no ponto fraco dele, infligindo uma condição.",
    },
    {
      nome: "Pressionar",
      regra:
        "Impressionar ou intimidar um oponente. Escolha uma abordagem e seu oponente não poderá usar essa abordagem na próxima troca.",
    },
    {   
      nome: "Esmagar",
      regra:
        "Marque 1-fadiga para destruir ou desestabilizar algo no ambiente, possivelmente infligindo ou superando um status positivo ou negativo apropriado.",
    },
  ],
  evadir_observar: [
    {
      nome: "Testar o Equilíbrio",
      regra:
        "Marque 1-fadiga para desafiar o equilíbrio de um oponente engajado. Pergunte a ele qual é seu princípio e ele deverá responder honestamente. Se você já souber o princípio dele, mude o equilíbrio do oponente para longe do centro ao questionar ou desafiar suas crenças e perspectivas.",
    },
    {
      nome: "Reforçar ou Debilitar",
      regra:
        "Ajude ou sabote um personagem próximo, infligindo um status apropriado.",
    },
    {
      nome: "Dedicar",
      regra:
        "Se centrar em meio à batalha. Mude seu equilíbrio rumo a um dos seus princípios, e da próxima vez que você assumir aquele princípio, não marque fadiga.",
    },
  ],
};

export const POSTURA: Record<string, { rola: string; extra?: string }> = {
  defender_manobrar: { rola: "Foco" },
  avancar_atacar: { rola: "Paixão" },
  evadir_observar: {
    rola: "Criatividade ou Harmonia",
    extra: "Ao escolher essa abordagem, remova 1-fadiga.",
  },
};

// Como usar uma técnica avançada, por nível (1 aprendida, 2 praticada, 3 dominada).
export const USO_NIVEL = [
  "",
  "Aprendida: precisa de 10+ na postura e você marca 1-fadiga a mais.",
  "Praticada: precisa de 10+ na postura.",
  "Dominada: use como uma técnica básica.",
];
