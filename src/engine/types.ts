// Tipos do motor de cálculo. Todos os valores monetários em reais (number), percentuais em pontos (ex.: 12 = 12%).

export type CanalId = 'ml-classico' | 'ml-premium' | 'shopee';

export type Reputacao = 'verde' | 'amarela' | 'vermelha';
export type ModalidadeML = 'mercado-envios' | 'flex';
export type PerfilShopee = 'cnpj' | 'cpf' | 'cpf-450';
export type Arredondamento = '90' | '99' | 'nenhum';

/** Faixa de preço: vale de `min` (inclusive) até o `min` da próxima faixa (exclusive). */
export interface FaixaPreco {
  min: number;
}

export interface CategoriaML {
  id: string;
  nome: string;
  classicoPct: number;
}

export interface FaixaPesoML {
  id: string;
  rotulo: string;
  /** Custo de envio por reputação e faixa de preço (mesma ordem de `faixasPrecoEnvio`). */
  custos: Record<Reputacao, number[]>;
  estimativa: boolean;
}

export interface ConfigML {
  categorias: CategoriaML[];
  /** Premium = Clássico + esta diferença, em pontos percentuais. */
  diferencaPremiumPct: number;
  modalidade: ModalidadeML;
  reputacao: Reputacao;
  /** Limites inferiores das faixas de preço da tabela de envio (Mercado Envios). */
  faixasPrecoEnvio: number[];
  /** Identifica a tabela de envio embutida de onde `faixasPeso` veio. */
  versaoTabelaEnvio: string;
  faixasPeso: FaixaPesoML[];
  /** Na primeira faixa de preço, o envio fica limitado a este % do preço. */
  limiteEnvioPrimeiraFaixaPct: number;
  /** Tarifa fixa por unidade no Flex/envio próprio. */
  tarifaFixaFlex: { min: number; valor: number }[];
}

export interface FaixaShopee {
  min: number;
  comissaoPct: number;
  taxaFixa: number;
}

export interface ConfigShopee {
  faixas: FaixaShopee[];
  perfil: PerfilShopee;
  adicionalCpf450: number;
}

export interface Padroes {
  impostoPct: number;
  embalagem: number;
  custoFixo: number;
  devolucaoPct: number;
  adsMlPct: number;
  adsShopeePct: number;
  arredondamento: Arredondamento;
}

export interface Config {
  versao: 1;
  conferidoEm: string; // ISO yyyy-mm-dd
  ml: ConfigML;
  shopee: ConfigShopee;
  padroes: Padroes;
}

/** Entradas de um cálculo (o que o usuário digita na calculadora). */
export interface Entrada {
  custoProduto: number;
  embalagem: number;
  custoFixo: number;
  impostoPct: number;
  devolucaoPct: number;
  adsMlPct: number;
  adsShopeePct: number;
  categoriaId: string;
  /** Comissão do Clássico digitada à mão; substitui a da categoria. O Premium soma a diferença. */
  comissaoOutraPct?: number;
  faixaPesoId: string;
  /**
   * Mercado Envios: custo de envio exato informado à mão (vale só no cálculo preço → lucro).
   * Flex: custo da sua entrega própria (vale nos dois modos).
   */
  freteManual?: number;
  /**
   * Mercado Envios: oferecer frete grátis rápido também abaixo de R$ 79 (opcional no ML).
   * Abaixo de R$ 79 o envio passa a custar o da faixa de R$ 79, sem o limite de metade do preço.
   */
  freteGratisRapido?: boolean;
}

export interface LinhaCusto {
  chave: ChaveCusto;
  rotulo: string;
  valor: number;
  detalhe?: string;
}

export type ChaveCusto =
  | 'produto'
  | 'embalagem'
  | 'custoFixo'
  | 'comissao'
  | 'taxaFixa'
  | 'envio'
  | 'entrega'
  | 'imposto'
  | 'ads'
  | 'devolucao';

export interface Resultado {
  canal: CanalId;
  preco: number;
  custos: LinhaCusto[];
  totalCustos: number;
  /** Quanto o marketplace retém (comissão, taxa fixa e envio). */
  totalMarketplace: number;
  /** O que o marketplace repassa: preço − comissão − taxa fixa − envio cobrado por ele. */
  recebido: number;
  lucro: number;
  /** lucro ÷ preço, em pontos percentuais */
  margemPct: number;
  /** lucro ÷ (produto + embalagem), em pontos percentuais; null quando o custo é zero */
  markupPct: number | null;
}

export type Alvo = { tipo: 'margem'; pct: number } | { tipo: 'lucro'; valor: number };

export type ResultadoReverso =
  | {
      atingivel: true;
      canal: CanalId;
      precoMinimo: number | null;
      precoIdealExato: number;
      precoIdeal: number;
      resultado: Resultado;
    }
  | {
      atingivel: false;
      canal: CanalId;
      precoMinimo: number | null;
      /** Margem máxima possível nesse canal, em pontos percentuais. */
      margemMaximaPct: number;
    };
