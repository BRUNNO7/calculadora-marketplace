import type {
  Alvo,
  ChaveCusto,
  Arredondamento,
  CanalId,
  Config,
  Entrada,
  LinhaCusto,
  Resultado,
  ResultadoReverso,
} from './types';

export const CANAIS: CanalId[] = ['ml-classico', 'ml-premium', 'shopee'];

export const NOME_CANAL: Record<CanalId, string> = {
  'ml-classico': 'ML Clássico',
  'ml-premium': 'ML Premium',
  shopee: 'Shopee',
};

const EPS = 1e-9;

/** Custos descontados pelo próprio marketplace antes do repasse. */
export const CHAVES_MARKETPLACE: ChaveCusto[] = ['comissao', 'taxaFixa', 'envio'];

/** Índice da faixa cujo `min` é o maior que ainda é ≤ preço. */
export function indiceFaixa(mins: number[], preco: number): number {
  let idx = 0;
  for (let i = 0; i < mins.length; i++) if (preco + EPS >= mins[i]) idx = i;
  return idx;
}

const arred2 = (v: number) => Math.round(v * 100) / 100;

/** Comissão do Premium: sempre a do Clássico mais a diferença configurada. */
export function premiumDe(classicoPct: number, config: Config): number {
  return classicoPct + config.ml.diferencaPremiumPct;
}

function comissaoMlPct(canal: CanalId, entrada: Entrada, config: Config): number {
  const outra = entrada.comissaoOutraPct;
  let classico: number;
  if (outra !== undefined && Number.isFinite(outra)) classico = outra;
  else {
    const cat =
      config.ml.categorias.find((c) => c.id === entrada.categoriaId) ?? config.ml.categorias[0];
    classico = cat ? cat.classicoPct : 0;
  }
  return canal === 'ml-premium' ? premiumDe(classico, config) : classico;
}

/** A partir deste preço o vendedor sempre oferece frete grátis rápido no ML. */
export const PRECO_FRETE_RAPIDO_ML = 79;

/** Frete grátis rápido abaixo de R$ 79 vale para este preço? */
function usaFreteRapido(preco: number, entrada: Entrada, config: Config): number | undefined {
  if (!entrada.freteGratisRapido || preco >= PRECO_FRETE_RAPIDO_ML) return undefined;
  const i = config.ml.faixasPrecoEnvio.findIndex((m) => m >= PRECO_FRETE_RAPIDO_ML);
  return i >= 0 ? i : undefined;
}

/**
 * Custo de envio do ML (Mercado Envios) pela tabela, já com reputação e limite da primeira faixa.
 * Com frete grátis rápido abaixo de R$ 79, cobra a faixa de R$ 79 e não aplica o limite.
 */
export function envioTabelaML(preco: number, entrada: Entrada, config: Config): number {
  const { ml } = config;
  const peso = ml.faixasPeso.find((p) => p.id === entrada.faixaPesoId) ?? ml.faixasPeso[0];
  if (!peso) return 0;
  const rapido = usaFreteRapido(preco, entrada, config);
  if (rapido !== undefined) return peso.custos[ml.reputacao]?.[rapido] ?? 0;
  const i = indiceFaixa(ml.faixasPrecoEnvio, preco);
  const base = peso.custos[ml.reputacao]?.[i] ?? 0;
  if (i === 0) return Math.min(base, (preco * ml.limiteEnvioPrimeiraFaixaPct) / 100);
  return base;
}

export interface OpcoesCalculo {
  /** Usa o frete manual do Mercado Envios no lugar da tabela (só no cálculo preço → lucro). */
  usarFreteManual?: boolean;
}

/** Preço → lucro para um canal. */
export function calcular(
  canal: CanalId,
  preco: number,
  entrada: Entrada,
  config: Config,
  opcoes: OpcoesCalculo = {},
): Resultado {
  const p = Math.max(0, preco);
  const custos: LinhaCusto[] = [];
  const add = (l: LinhaCusto) => custos.push(l);

  add({ chave: 'produto', rotulo: 'Produto', valor: entrada.custoProduto });
  if (entrada.embalagem) add({ chave: 'embalagem', rotulo: 'Embalagem', valor: entrada.embalagem });
  if (entrada.custoFixo) add({ chave: 'custoFixo', rotulo: 'Custo fixo', valor: entrada.custoFixo });

  let adsPct: number;
  if (canal === 'shopee') {
    const { shopee } = config;
    const faixa = shopee.faixas[indiceFaixa(shopee.faixas.map((f) => f.min), p)];
    add({
      chave: 'comissao',
      rotulo: 'Comissão',
      valor: (p * faixa.comissaoPct) / 100,
      detalhe: `${fmtPct(faixa.comissaoPct)}`,
    });
    const adicional = shopee.perfil === 'cpf-450' ? shopee.adicionalCpf450 : 0;
    add({
      chave: 'taxaFixa',
      rotulo: 'Taxa por item',
      valor: faixa.taxaFixa + adicional,
      detalhe: adicional ? 'inclui adicional CPF' : undefined,
    });
    adsPct = entrada.adsShopeePct;
  } else {
    const pct = comissaoMlPct(canal, entrada, config);
    add({ chave: 'comissao', rotulo: 'Comissão', valor: (p * pct) / 100, detalhe: fmtPct(pct) });
    if (config.ml.modalidade === 'flex') {
      const tf = config.ml.tarifaFixaFlex;
      const fixa = tf.length ? tf[indiceFaixa(tf.map((t) => t.min), p)].valor : 0;
      if (fixa) add({ chave: 'taxaFixa', rotulo: 'Tarifa fixa', valor: fixa });
      if (entrada.freteManual)
        add({ chave: 'entrega', rotulo: 'Entrega própria', valor: entrada.freteManual });
    } else {
      const manual = opcoes.usarFreteManual && entrada.freteManual !== undefined;
      add({
        chave: 'envio',
        rotulo: 'Envio',
        valor: manual ? (entrada.freteManual as number) : envioTabelaML(p, entrada, config),
        detalhe: manual ? 'manual' : usaFreteRapido(p, entrada, config) !== undefined ? 'rápido' : 'tabela',
      });
    }
    adsPct = entrada.adsMlPct;
  }

  if (entrada.impostoPct)
    add({
      chave: 'imposto',
      rotulo: 'Imposto',
      valor: (p * entrada.impostoPct) / 100,
      detalhe: fmtPct(entrada.impostoPct),
    });
  if (adsPct) add({ chave: 'ads', rotulo: 'Anúncios', valor: (p * adsPct) / 100, detalhe: fmtPct(adsPct) });
  if (entrada.devolucaoPct)
    add({
      chave: 'devolucao',
      rotulo: 'Devoluções',
      valor: (p * entrada.devolucaoPct) / 100,
      detalhe: fmtPct(entrada.devolucaoPct),
    });

  const totalCustos = custos.reduce((s, c) => s + c.valor, 0);
  const totalMarketplace = custos
    .filter((c) => CHAVES_MARKETPLACE.includes(c.chave))
    .reduce((s, c) => s + c.valor, 0);
  const lucro = p - totalCustos;
  const base = entrada.custoProduto + entrada.embalagem;
  return {
    canal,
    preco: p,
    custos,
    totalCustos,
    totalMarketplace,
    recebido: p - totalMarketplace,
    lucro,
    margemPct: p > 0 ? (lucro / p) * 100 : 0,
    markupPct: base > 0 ? (lucro / base) * 100 : null,
  };
}

function fmtPct(v: number) {
  return `${v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
}

/** Pontos onde as regras do canal mudam (o lucro é linear entre eles). */
function pontosDeQuebra(canal: CanalId, entrada: Entrada, config: Config): number[] {
  const pts = new Set<number>([0]);
  if (canal === 'shopee') {
    config.shopee.faixas.forEach((f) => pts.add(f.min));
  } else if (config.ml.modalidade === 'flex') {
    config.ml.tarifaFixaFlex.forEach((t) => pts.add(t.min));
  } else {
    const { ml } = config;
    ml.faixasPrecoEnvio.forEach((m) => pts.add(m));
    // limite de % do preço na primeira faixa cria uma quebra em custo / pct
    const peso = ml.faixasPeso.find((p) => p.id === entrada.faixaPesoId) ?? ml.faixasPeso[0];
    if (peso && ml.limiteEnvioPrimeiraFaixaPct > 0 && !entrada.freteGratisRapido) {
      const base = peso.custos[ml.reputacao]?.[0] ?? 0;
      pts.add((base * 100) / ml.limiteEnvioPrimeiraFaixaPct);
    }
  }
  return [...pts].filter((v) => v >= 0).sort((a, b) => a - b);
}

const centavoAcima = (v: number) => Math.ceil(v * 100 - 1e-6) / 100;

/**
 * Menor preço em que lucro − alvo ≥ 0, testando cada trecho entre quebras de faixa.
 * Retorna null se nenhum preço atinge o alvo.
 */
function menorPrecoQueAtinge(
  canal: CanalId,
  entrada: Entrada,
  config: Config,
  alvo: Alvo,
): number | null {
  const f = (p: number) => {
    const lucro = calcular(canal, p, entrada, config).lucro;
    return alvo.tipo === 'margem' ? lucro - (alvo.pct / 100) * p : lucro - alvo.valor;
  };
  const q = pontosDeQuebra(canal, entrada, config);
  const candidatos: number[] = [];
  for (let i = 0; i < q.length; i++) {
    const a = Math.max(q[i], 0.01);
    const fim = i + 1 < q.length ? q[i + 1] : Infinity;
    if (a >= fim) continue;
    const a2 = Number.isFinite(fim) ? a + Math.min(1, (fim - a) / 2) : a + 1;
    const fa = f(a);
    const inclinacao = (f(a2) - fa) / (a2 - a);
    let p: number | null = null;
    if (fa >= -EPS) p = a;
    else if (inclinacao > EPS) {
      const raiz = a - fa / inclinacao;
      if (raiz < fim) p = raiz;
    }
    if (p === null) continue;
    // ajusta para centavos e confere (o arredondamento pode cair na faixa seguinte)
    let c = centavoAcima(p);
    for (let k = 0; k < 3 && f(c) < -1e-6; k++) c = arred2(c + 0.01);
    if (f(c) >= -1e-6) candidatos.push(c);
  }
  return candidatos.length ? Math.min(...candidatos) : null;
}

/** Margem máxima (em pontos) quando o preço cresce sem limite: inclinação do lucro na última faixa. */
function margemMaxima(canal: CanalId, entrada: Entrada, config: Config): number {
  const q = pontosDeQuebra(canal, entrada, config);
  const a = Math.max(q[q.length - 1], 1) * 10 + 1000;
  const l1 = calcular(canal, a, entrada, config).lucro;
  const l2 = calcular(canal, a + 1000, entrada, config).lucro;
  return ((l2 - l1) / 1000) * 100;
}

/** Arredonda para cima até o final escolhido (,90 ou ,99). */
export function arredondarFinal(preco: number, modo: Arredondamento): number {
  if (modo === 'nenhum') return centavoAcima(preco);
  const final = modo === '90' ? 0.9 : 0.99;
  let c = Math.floor(preco) + final;
  if (c + 1e-6 < preco) c += 1;
  return arred2(c);
}

/** Custo + alvo → preço mínimo (lucro zero) e preço ideal, para um canal. */
export function calcularReverso(
  canal: CanalId,
  entrada: Entrada,
  config: Config,
  alvo: Alvo,
): ResultadoReverso {
  const precoMinimo = menorPrecoQueAtinge(canal, entrada, config, { tipo: 'lucro', valor: 0 });
  const exato = menorPrecoQueAtinge(canal, entrada, config, alvo);
  if (exato === null) {
    return { atingivel: false, canal, precoMinimo, margemMaximaPct: margemMaxima(canal, entrada, config) };
  }
  const atinge = (p: number) => {
    const r = calcular(canal, p, entrada, config);
    return alvo.tipo === 'margem' ? r.lucro - (alvo.pct / 100) * p >= -1e-6 : r.lucro - alvo.valor >= -1e-6;
  };
  // O preço arredondado pode cair numa faixa mais cara: sobe de real em real até atingir de novo.
  let ideal = arredondarFinal(exato, config.padroes.arredondamento);
  const passo = config.padroes.arredondamento === 'nenhum' ? 0.01 : 1;
  for (let k = 0; k < 10000 && !atinge(ideal); k++) ideal = arred2(ideal + passo);
  return {
    atingivel: true,
    canal,
    precoMinimo,
    precoIdealExato: exato,
    precoIdeal: ideal,
    resultado: calcular(canal, ideal, entrada, config),
  };
}

/** Entrada inicial a partir dos padrões da configuração. */
export function entradaInicial(config: Config): Entrada {
  return {
    custoProduto: 0,
    embalagem: config.padroes.embalagem,
    custoFixo: config.padroes.custoFixo,
    impostoPct: config.padroes.impostoPct,
    devolucaoPct: config.padroes.devolucaoPct,
    adsMlPct: config.padroes.adsMlPct,
    adsShopeePct: config.padroes.adsShopeePct,
    categoriaId: config.ml.categorias[0]?.id ?? '',
    faixaPesoId: config.ml.faixasPeso[0]?.id ?? '',
  };
}
