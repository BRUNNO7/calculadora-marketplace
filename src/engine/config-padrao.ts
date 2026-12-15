import type { Config, FaixaPesoML } from './types';

/**
 * Tabela padrão de tarifas. Pesquisada em 15/12/2026; veja docs/taxas.md para fontes e grau de confiança.
 * Tudo aqui é editável na tela de Configurações.
 */

/** Limites inferiores das faixas de preço da tabela de envio do ML (Mercado Envios, desde 24/08/2026). */
export const FAIXAS_PRECO_ENVIO_ML = [0, 19, 49, 79, 100, 120, 150, 200];

/** Pacote até 0,3 kg, reputação verde. Valores encontrados em várias fontes concordantes. */
const BASE_03KG = [5.65, 6.85, 8.15, 12.95, 14.95, 16.95, 19.05, 21.65];

/**
 * Custo de envio na faixa R$79–99,99 por peso. Só a linha de 0,3 kg é confirmada;
 * as demais são estimativas a partir de fontes que divergem entre si.
 */
const PESOS: { id: string; rotulo: string; na79: number }[] = [
  { id: 'ate-0.3', rotulo: 'Até 0,3 kg', na79: 12.95 },
  { id: '0.3-0.5', rotulo: '0,3 a 0,5 kg', na79: 13.45 },
  { id: '0.5-1', rotulo: '0,5 a 1 kg', na79: 13.95 },
  { id: '1-1.5', rotulo: '1 a 1,5 kg', na79: 14.45 },
  { id: '1.5-2', rotulo: '1,5 a 2 kg', na79: 15.05 },
  { id: '2-3', rotulo: '2 a 3 kg', na79: 16.45 },
  { id: '3-4', rotulo: '3 a 4 kg', na79: 18.05 },
  { id: '4-5', rotulo: '4 a 5 kg', na79: 19.75 },
  { id: '5-6', rotulo: '5 a 6 kg', na79: 25.95 },
  { id: '6-8', rotulo: '6 a 8 kg', na79: 28.15 },
  { id: '8-10', rotulo: '8 a 10 kg', na79: 34.25 },
  { id: '10-15', rotulo: '10 a 15 kg', na79: 45.95 },
  { id: '15-20', rotulo: '15 a 20 kg', na79: 55.95 },
  { id: '20-30', rotulo: '20 a 30 kg', na79: 75.95 },
];

const para5Centavos = (v: number) => Math.round(v * 20) / 20;

function gerarFaixasPeso(): FaixaPesoML[] {
  const ref = BASE_03KG[3];
  return PESOS.map((p, i) => {
    const delta = p.na79 - ref;
    const custos = BASE_03KG.map((base, faixa) =>
      i === 0
        ? base
        : faixa < 3
          ? // abaixo de R$79 o ML subsidia mais: metade do acréscimo por peso
            para5Centavos(base + delta * 0.5)
          : para5Centavos(base * (p.na79 / ref)),
    );
    return { id: p.id, rotulo: p.rotulo, custos, estimativa: i !== 0 };
  });
}

export function criarConfigPadrao(): Config {
  return {
    versao: 1,
    conferidoEm: '2026-12-15',
    ml: {
      categorias: [{ id: 'padrao', nome: 'Padrão', classicoPct: 12 }],
      diferencaPremiumPct: 5,
      modalidade: 'mercado-envios',
      reputacao: 'verde',
      // estimativa: amarela ~15% e laranja/vermelha ~45% acima da verde
      multiplicadorReputacao: { verde: 1, amarela: 1.15, vermelha: 1.45 },
      faixasPrecoEnvio: [...FAIXAS_PRECO_ENVIO_ML],
      faixasPeso: gerarFaixasPeso(),
      limiteEnvioPrimeiraFaixaPct: 50,
      tarifaFixaFlex: [
        { min: 0, valor: 6.25 },
        { min: 19, valor: 6.65 },
        { min: 49, valor: 7.75 },
        { min: 79, valor: 0 },
      ],
    },
    shopee: {
      faixas: [
        { min: 0, comissaoPct: 20, taxaFixa: 4.5 },
        { min: 80, comissaoPct: 14, taxaFixa: 16 },
        { min: 100, comissaoPct: 14, taxaFixa: 20 },
        { min: 200, comissaoPct: 14, taxaFixa: 26 },
      ],
      perfil: 'cnpj',
      adicionalCpf450: 3,
    },
    padroes: {
      impostoPct: 6,
      embalagem: 0,
      custoFixo: 0,
      devolucaoPct: 0,
      adsMlPct: 0,
      adsShopeePct: 0,
      arredondamento: '90',
    },
  };
}
