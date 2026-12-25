import type { Config, FaixaPesoML } from './types';

/**
 * Tabela padrão de tarifas. Pesquisada em 15/12/2026; tabela de envio do ML conferida na fonte oficial em
 * 25/12/2026. Veja docs/taxas.md para fontes e grau de confiança.
 * Tudo aqui é editável na tela de Configurações.
 */

/** Limites inferiores das faixas de preço da tabela de envio do ML (Mercado Envios, desde 24/08/2026). */
export const FAIXAS_PRECO_ENVIO_ML = [0, 19, 49, 79, 100, 120, 150, 200];

/**
 * Versão da tabela de envio embutida. Quando muda, configurações salvas com outra versão
 * recebem a tabela nova (ver armazenamento.ts).
 */
export const VERSAO_TABELA_ENVIO_ML = 'ml-ajuda-40538-2026-12-25';

/**
 * Custos dos Envios no Mercado Livre para MercadoLíder, reputação verde ou sem reputação.
 * Produtos novos por Full, Coleta e Agências. Fonte oficial: https://www.mercadolivre.com.br/ajuda/40538
 * (lida em 25/12/2026). Colunas na ordem de FAIXAS_PRECO_ENVIO_ML.
 */
const TABELA_ENVIO_ML: Omit<FaixaPesoML, 'estimativa'>[] = [
  { id: 'ate-0.3', rotulo: 'Até 0,3 kg', custos: [5.65, 6.85, 8.15, 12.95, 14.95, 16.95, 19.05, 21.65] },
  { id: '0.3-0.5', rotulo: '0,3 a 0,5 kg', custos: [5.95, 6.95, 8.25, 13.85, 16.15, 18.15, 20.45, 23.25] },
  { id: '0.5-1', rotulo: '0,5 a 1 kg', custos: [6.05, 7.15, 8.45, 14.45, 16.85, 19.05, 21.35, 24.45] },
  { id: '1-1.5', rotulo: '1 a 1,5 kg', custos: [6.15, 7.35, 8.65, 14.75, 17.15, 19.45, 21.75, 25.45] },
  { id: '1.5-2', rotulo: '1,5 a 2 kg', custos: [6.25, 7.45, 8.75, 15.05, 17.65, 19.85, 22.25, 25.55] },
  { id: '2-3', rotulo: '2 a 3 kg', custos: [6.35, 8.65, 9.15, 16.45, 19.15, 21.65, 24.35, 27.05] },
  { id: '3-4', rotulo: '3 a 4 kg', custos: [6.45, 8.75, 9.75, 17.85, 20.75, 23.35, 26.35, 29.25] },
  { id: '4-5', rotulo: '4 a 5 kg', custos: [6.55, 8.85, 10.25, 19.75, 22.85, 26.05, 29.25, 32.45] },
  { id: '5-6', rotulo: '5 a 6 kg', custos: [6.65, 8.95, 10.35, 25.95, 29.15, 33.35, 36.45, 40.85] },
  { id: '6-7', rotulo: '6 a 7 kg', custos: [6.75, 9.05, 10.45, 27.55, 31.65, 36.75, 40.85, 45.25] },
  { id: '7-8', rotulo: '7 a 8 kg', custos: [6.85, 9.25, 10.55, 29.45, 34.35, 39.25, 44.15, 49.35] },
  { id: '8-9', rotulo: '8 a 9 kg', custos: [6.95, 9.35, 10.65, 30.25, 35.25, 40.35, 45.35, 50.75] },
  { id: '9-10', rotulo: '9 a 10 kg', custos: [7.05, 9.45, 10.85, 38.25, 45.05, 51.95, 58.75, 65.85] },
  { id: '10-11', rotulo: '10 a 11 kg', custos: [7.05, 9.65, 11.05, 41.65, 48.55, 55.45, 62.35, 69.35] },
  { id: '11-13', rotulo: '11 a 13 kg', custos: [7.15, 10.05, 11.45, 42.55, 49.75, 56.85, 63.85, 70.95] },
  { id: '13-15', rotulo: '13 a 15 kg', custos: [7.25, 10.25, 11.65, 45.55, 52.95, 60.55, 68.15, 75.65] },
  { id: '15-17', rotulo: '15 a 17 kg', custos: [7.35, 10.45, 11.85, 48.95, 56.55, 64.05, 71.35, 79.35] },
  { id: '17-20', rotulo: '17 a 20 kg', custos: [7.45, 10.65, 12.05, 55.15, 64.35, 73.55, 82.75, 91.95] },
  { id: '20-25', rotulo: '20 a 25 kg', custos: [7.65, 11.05, 12.25, 64.55, 75.75, 85.45, 96.25, 106.85] },
  { id: '25-30', rotulo: '25 a 30 kg', custos: [7.75, 11.25, 12.45, 66.45, 76.05, 86.25, 97.15, 107.85] },
  { id: '30-40', rotulo: '30 a 40 kg', custos: [7.85, 11.45, 12.65, 68.35, 79.65, 89.75, 100.05, 107.95] },
  { id: '40-50', rotulo: '40 a 50 kg', custos: [7.95, 11.65, 12.85, 70.95, 81.85, 92.85, 103.45, 111.65] },
  { id: '50-60', rotulo: '50 a 60 kg', custos: [8.05, 11.85, 13.05, 75.55, 87.25, 99.05, 110.25, 119.05] },
  { id: '60-70', rotulo: '60 a 70 kg', custos: [8.15, 12.05, 13.25, 80.95, 93.75, 105.95, 118.05, 127.45] },
  { id: '70-80', rotulo: '70 a 80 kg', custos: [8.25, 12.25, 13.45, 84.65, 97.95, 110.75, 123.35, 133.15] },
  { id: '80-90', rotulo: '80 a 90 kg', custos: [8.35, 12.45, 13.65, 94.05, 108.35, 122.95, 136.95, 147.85] },
  { id: '90-100', rotulo: '90 a 100 kg', custos: [8.45, 12.65, 13.85, 107.45, 124.85, 140.45, 156.45, 168.85] },
  { id: '100-125', rotulo: '100 a 125 kg', custos: [8.55, 12.85, 14.05, 120.15, 138.95, 156.95, 174.85, 188.85] },
  { id: '125-150', rotulo: '125 a 150 kg', custos: [8.65, 12.85, 14.25, 127.45, 147.05, 166.55, 185.55, 200.35] },
  { id: 'mais-150', rotulo: 'Mais de 150 kg', custos: [8.75, 12.85, 14.45, 167.05, 193.35, 218.45, 243.45, 262.85] },
];

function gerarFaixasPeso(): FaixaPesoML[] {
  return TABELA_ENVIO_ML.map((p) => ({ ...p, custos: [...p.custos], estimativa: false }));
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
      versaoTabelaEnvio: VERSAO_TABELA_ENVIO_ML,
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
