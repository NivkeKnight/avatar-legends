// Regras fixas do JLU usadas pela ficha (números do Tier e nomes dos campos).
export type TierKey = 'D' | 'C' | 'B' | 'A' | 'S';
export type AttrKey = 'potencia' | 'precisao' | 'agilidade' | 'resistencia' | 'mente' | 'espirito';

// Tabela do Tier: PAX inicial, Determinação base, Defesa base, Bônus de Ataque base, dado de dano
export const TIERS: Record<TierKey, { nome: string; pax: number; det: number; def: number; atq: number; dado: string }> = {
  D: { nome: 'Ano Um', pax: 40, det: 12, def: 15, atq: 1, dado: 'd6' },
  C: { nome: 'Herói Local', pax: 60, det: 15, def: 18, atq: 2, dado: 'd6' },
  B: { nome: 'Titãs', pax: 100, det: 20, def: 21, atq: 3, dado: 'd8' },
  A: { nome: 'Melhores do Mundo', pax: 150, det: 30, def: 25, atq: 4, dado: 'd8' },
  S: { nome: 'Lendas', pax: 250, det: 50, def: 30, atq: 5, dado: 'd12' },
};
// Maior Grau que o Tier permite num Poder (S = sem limite; o livro vai até o 5)
export const GRAU_MAX: Record<TierKey, number> = { D: 2, C: 3, B: 4, A: 5, S: 5 };
export const TIER_ORDEM: TierKey[] = ['D', 'C', 'B', 'A', 'S'];

export const ATRIBUTOS: { key: AttrKey; label: string }[] = [
  { key: 'potencia', label: 'Potência' },
  { key: 'precisao', label: 'Precisão' },
  { key: 'agilidade', label: 'Agilidade' },
  { key: 'resistencia', label: 'Resistência' },
  { key: 'mente', label: 'Mente' },
  { key: 'espirito', label: 'Espírito' },
];

export const CONDICOES = ['Cansado', 'Ferido', 'K.O.']; // cond: 0 = nenhuma, 1..3 = a marcada
export const DADOS = ['d6', 'd8', 'd12'];

export type Par = { comp: number; mod: number };

// Tudo que a ficha guarda (fica em jlu_characters.data)
export type JluData = {
  alias: string;
  tier: TierKey;
  pax_total: number;
  pax_disp: number; // (antigo; a ficha agora calcula Total − Gastos)
  pax_disp_man?: number | null; // se preenchido, vale no lugar do cálculo
  iniciativa_mod: number; // ajuste manual da Iniciativa (sempre existe, começa em 0)
  attrs: Record<AttrKey, Par>;
  det_mod: number;
  det_atual: number | null; // null = igual ao total
  cond: number; // 0 = sem condição, 1 Cansado, 2 Ferido, 3 K.O.
  dado: string | null; // null = o do Tier
  atq_mod: number;
  def_mod: number;
  bloq_mod: number;
  esq_mod: number;
  dano_mod: number;
  rd: number;
  origem: string;
  orig_id?: string; // origem escolhida da biblioteca
  arquetipo: string;
  arq_id?: string; // arquétipo escolhido da biblioteca
  arq_habs?: string[]; // nomes das habilidades escolhidas
  habilidades: string[];
  limitacoes: string[];
  tracos: string[];
  equip_sel?: { id: string; nome: string; pax: number; nota: string; usos?: number }[]; // equipamentos (pode repetir)
  trein_sel?: { id: string; nome: string; pax: number; grau: number; techs: string[]; extras: number; custo_man?: number | null }[]; // Treinamentos Marciais
  lim_sel?: { id: string; nome: string; nota: string }[]; // limitações da biblioteca
  traco_sel?: { id: string; nome: string; pax: number }[]; // traços da biblioteca
  conh_sel?: { id: string; nome: string; pax: number }[]; // conhecimentos da biblioteca
  conhecimentos: string[];
  poderes: { texto: string; pax: number; id?: string; grau?: number }[];
  notas: string;
};

export function fichaVazia(): JluData {
  const z = { comp: 0, mod: 0 };
  return {
    iniciativa_mod: 0, alias: '', tier: 'D', pax_total: TIERS.D.pax, pax_disp: TIERS.D.pax,
    attrs: { potencia: { ...z }, precisao: { ...z }, agilidade: { ...z }, resistencia: { ...z }, mente: { ...z }, espirito: { ...z } },
    det_mod: 0, det_atual: null, cond: 0, dado: null,
    atq_mod: 0, def_mod: 0, bloq_mod: 0, esq_mod: 0, dano_mod: 0, rd: 0,
    origem: '', arquetipo: '', habilidades: [''], limitacoes: [''], tracos: [''], conhecimentos: [''],
    poderes: [{ texto: '', pax: 0 }], notas: '',
  };
}

// Junta o que veio do banco com os valores padrão (ficha antiga ou vazia não quebra)
export function normalizar(d: Partial<JluData> | null | undefined): JluData {
  const v = fichaVazia();
  const x = (d ?? {}) as Partial<JluData>;
  return {
    ...v, ...x,
    attrs: { ...v.attrs, ...(x.attrs ?? {}) },
    cond: Math.min(Math.max(Number(x.cond) || 0, 0), CONDICOES.length), // fichas antigas tinham 6 condições
    habilidades: x.habilidades?.length ? x.habilidades : v.habilidades,
    limitacoes: x.limitacoes?.length ? x.limitacoes : v.limitacoes,
    tracos: x.tracos?.length ? x.tracos : v.tracos,
    conhecimentos: x.conhecimentos?.length ? x.conhecimentos : v.conhecimentos,
    poderes: x.poderes?.length ? x.poderes : v.poderes,
  };
}

// Todos os totais calculados da ficha
export function calcular(d: JluData) {
  const t = TIERS[d.tier];
  const a = (k: AttrKey) => d.attrs[k].comp + d.attrs[k].mod;
  const det = t.det + a('espirito') + a('resistencia') + d.det_mod;
  const def = t.def + d.def_mod;
  // Atributos: +3 custa 5 PAX (arredonda para cima)
  const paxAtributos = (Object.keys(d.attrs) as AttrKey[]).reduce((s, k) => s + Math.ceil(Math.max(d.attrs[k].comp, 0) * 5 / 3), 0);
  // Treinamento Marcial: 6 PAX por Grau (o preço vem da biblioteca) + 3 PAX por técnica adicional
  const paxTrein = (d.trein_sel ?? []).reduce((s, x) => s + (x.custo_man ?? (Number(x.pax) || 0) * x.grau + 3 * (x.extras || 0)), 0);
  const paxEquip = (d.equip_sel ?? []).reduce((s, x) => s + (Number(x.pax) || 0), 0);
  const paxTotal =
    paxAtributos + paxTrein + paxEquip +
    d.poderes.reduce((s, p) => s + (Number(p.pax) || 0), 0) +
    (d.traco_sel ?? []).reduce((s, p) => s + (Number(p.pax) || 0), 0) +
    (d.conh_sel ?? []).reduce((s, p) => s + (Number(p.pax) || 0), 0);
  return {
    attr: (k: AttrKey) => a(k),
    det,
    defesa: def,
    ataque: t.atq + a('precisao') + d.atq_mod,
    bloqueio: def + a('resistencia') + d.bloq_mod,
    esquiva: def + a('agilidade') + d.esq_mod,
    danoPot: a('potencia') + d.dano_mod,
    danoEsp: a('espirito') + d.dano_mod,
    dado: d.dado ?? t.dado,
    iniciativa: 10 + a('agilidade') + (d.iniciativa_mod ?? 0),
    paxAtributos,
    paxTrein,
    paxDisp: d.pax_disp_man ?? d.pax_total - paxTotal,
    paxGasto: paxTotal,
  };
}

// Habilidades de arquétipo que o Tier permite: 2 no Tier D, +1 nos Tiers B e S
export const HABS_POR_TIER: Record<TierKey, number> = { D: 2, C: 2, B: 3, A: 3, S: 4 };