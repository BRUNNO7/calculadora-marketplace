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
export const VERSAO_TABELA_ENVIO_ML = 'ml-ajuda-40538-40545-40547-2026-12-25';

/**
 * Custos dos Envios no Mercado Livre, produtos novos por Full, Coleta e Agências, lidos em 25/12/2026
 * nas páginas oficiais da central de ajuda, uma por reputação:
 * - verde, MercadoLíder ou sem reputação: https://www.mercadolivre.com.br/ajuda/40538
 * - amarela: https://www.mercadolivre.com.br/ajuda/40545
 * - laranja ou vermelha: https://www.mercadolivre.com.br/ajuda/40547
 * Colunas na ordem de FAIXAS_PRECO_ENVIO_ML.
 */
const TABELA_ENVIO_ML: Omit<FaixaPesoML, 'estimativa'>[] = [
  {
    id: 'ate-0.3',
    rotulo: 'Até 0,3 kg',
    custos: {
      verde: [5.65, 6.85, 8.15, 12.95, 14.95, 16.95, 19.05, 21.65],
      amarela: [6.46, 7.83, 9.31, 15.54, 17.94, 20.34, 22.86, 25.98],
      vermelha: [8.07, 9.79, 11.64, 25.9, 29.9, 33.9, 38.1, 43.3],
    },
  },
  {
    id: '0.3-0.5',
    rotulo: '0,3 a 0,5 kg',
    custos: {
      verde: [5.95, 6.95, 8.25, 13.85, 16.15, 18.15, 20.45, 23.25],
      amarela: [6.8, 7.94, 9.43, 16.62, 19.38, 21.78, 24.54, 27.9],
      vermelha: [8.5, 9.93, 11.79, 27.7, 32.3, 36.3, 40.9, 46.5],
    },
  },
  {
    id: '0.5-1',
    rotulo: '0,5 a 1 kg',
    custos: {
      verde: [6.05, 7.15, 8.45, 14.45, 16.85, 19.05, 21.35, 24.45],
      amarela: [6.91, 8.17, 9.66, 17.34, 20.22, 22.86, 25.62, 29.34],
      vermelha: [8.64, 10.21, 12.07, 28.9, 33.7, 38.1, 42.7, 48.9],
    },
  },
  {
    id: '1-1.5',
    rotulo: '1 a 1,5 kg',
    custos: {
      verde: [6.15, 7.35, 8.65, 14.75, 17.15, 19.45, 21.75, 25.45],
      amarela: [7.03, 8.4, 9.89, 17.7, 20.58, 23.34, 26.1, 30.54],
      vermelha: [8.79, 10.5, 12.36, 29.5, 34.3, 38.9, 43.5, 50.9],
    },
  },
  {
    id: '1.5-2',
    rotulo: '1,5 a 2 kg',
    custos: {
      verde: [6.25, 7.45, 8.75, 15.05, 17.65, 19.85, 22.25, 25.55],
      amarela: [7.14, 8.51, 10.0, 18.06, 21.18, 23.82, 26.7, 30.66],
      vermelha: [8.93, 10.64, 12.5, 30.1, 35.3, 39.7, 44.5, 51.1],
    },
  },
  {
    id: '2-3',
    rotulo: '2 a 3 kg',
    custos: {
      verde: [6.35, 8.65, 9.15, 16.45, 19.15, 21.65, 24.35, 27.05],
      amarela: [7.26, 9.89, 10.46, 19.74, 22.98, 25.98, 29.22, 32.46],
      vermelha: [9.07, 12.36, 13.07, 32.9, 38.3, 43.3, 48.7, 54.1],
    },
  },
  {
    id: '3-4',
    rotulo: '3 a 4 kg',
    custos: {
      verde: [6.45, 8.75, 9.75, 17.85, 20.75, 23.35, 26.35, 29.25],
      amarela: [7.37, 10.0, 11.14, 21.42, 24.9, 28.02, 31.62, 35.1],
      vermelha: [9.21, 12.5, 13.93, 35.7, 41.5, 46.7, 52.7, 58.5],
    },
  },
  {
    id: '4-5',
    rotulo: '4 a 5 kg',
    custos: {
      verde: [6.55, 8.85, 10.25, 19.75, 22.85, 26.05, 29.25, 32.45],
      amarela: [7.49, 10.11, 11.71, 23.7, 27.42, 31.26, 35.1, 38.94],
      vermelha: [9.36, 12.64, 14.64, 39.5, 45.7, 52.1, 58.5, 64.9],
    },
  },
  {
    id: '5-6',
    rotulo: '5 a 6 kg',
    custos: {
      verde: [6.65, 8.95, 10.35, 25.95, 29.15, 33.35, 36.45, 40.85],
      amarela: [7.6, 10.23, 11.83, 31.14, 34.98, 40.02, 43.74, 49.02],
      vermelha: [9.5, 12.79, 14.79, 51.9, 58.3, 66.7, 72.9, 81.7],
    },
  },
  {
    id: '6-7',
    rotulo: '6 a 7 kg',
    custos: {
      verde: [6.75, 9.05, 10.45, 27.55, 31.65, 36.75, 40.85, 45.25],
      amarela: [7.71, 10.34, 11.94, 33.06, 37.98, 44.1, 49.02, 54.3],
      vermelha: [9.64, 12.93, 14.93, 55.1, 63.3, 73.5, 81.7, 90.5],
    },
  },
  {
    id: '7-8',
    rotulo: '7 a 8 kg',
    custos: {
      verde: [6.85, 9.25, 10.55, 29.45, 34.35, 39.25, 44.15, 49.35],
      amarela: [7.83, 10.57, 12.06, 35.34, 41.22, 47.1, 52.98, 59.22],
      vermelha: [9.79, 13.21, 15.07, 58.9, 68.7, 78.5, 88.3, 98.7],
    },
  },
  {
    id: '8-9',
    rotulo: '8 a 9 kg',
    custos: {
      verde: [6.95, 9.35, 10.65, 30.25, 35.25, 40.35, 45.35, 50.75],
      amarela: [7.94, 10.69, 12.17, 36.3, 42.3, 48.42, 54.42, 60.9],
      vermelha: [9.93, 13.36, 15.21, 60.5, 70.5, 80.7, 90.7, 101.5],
    },
  },
  {
    id: '9-10',
    rotulo: '9 a 10 kg',
    custos: {
      verde: [7.05, 9.45, 10.85, 38.25, 45.05, 51.95, 58.75, 65.85],
      amarela: [8.06, 10.8, 12.4, 45.9, 54.06, 62.34, 70.5, 79.02],
      vermelha: [10.07, 13.5, 15.5, 76.5, 90.1, 103.9, 117.5, 131.7],
    },
  },
  {
    id: '10-11',
    rotulo: '10 a 11 kg',
    custos: {
      verde: [7.05, 9.65, 11.05, 41.65, 48.55, 55.45, 62.35, 69.35],
      amarela: [8.06, 11.03, 12.63, 49.98, 58.26, 66.54, 74.82, 83.22],
      vermelha: [10.07, 13.79, 15.79, 83.3, 97.1, 110.9, 124.7, 138.7],
    },
  },
  {
    id: '11-13',
    rotulo: '11 a 13 kg',
    custos: {
      verde: [7.15, 10.05, 11.45, 42.55, 49.75, 56.85, 63.85, 70.95],
      amarela: [8.17, 11.49, 13.09, 51.06, 59.7, 68.22, 76.62, 85.14],
      vermelha: [10.21, 14.36, 16.36, 85.1, 99.5, 113.7, 127.7, 141.9],
    },
  },
  {
    id: '13-15',
    rotulo: '13 a 15 kg',
    custos: {
      verde: [7.25, 10.25, 11.65, 45.55, 52.95, 60.55, 68.15, 75.65],
      amarela: [8.29, 11.71, 13.31, 54.66, 63.54, 72.66, 81.78, 90.78],
      vermelha: [10.36, 14.64, 16.64, 91.1, 105.9, 121.1, 136.3, 151.3],
    },
  },
  {
    id: '15-17',
    rotulo: '15 a 17 kg',
    custos: {
      verde: [7.35, 10.45, 11.85, 48.95, 56.55, 64.05, 71.35, 79.35],
      amarela: [8.4, 11.94, 13.54, 58.74, 67.86, 76.86, 85.62, 95.22],
      vermelha: [10.5, 14.93, 16.93, 97.9, 113.1, 128.1, 142.7, 158.7],
    },
  },
  {
    id: '17-20',
    rotulo: '17 a 20 kg',
    custos: {
      verde: [7.45, 10.65, 12.05, 55.15, 64.35, 73.55, 82.75, 91.95],
      amarela: [8.51, 12.17, 13.77, 66.18, 77.22, 88.26, 99.3, 110.34],
      vermelha: [10.64, 15.21, 17.21, 110.3, 128.7, 147.1, 165.5, 183.9],
    },
  },
  {
    id: '20-25',
    rotulo: '20 a 25 kg',
    custos: {
      verde: [7.65, 11.05, 12.25, 64.55, 75.75, 85.45, 96.25, 106.85],
      amarela: [8.74, 12.63, 14.0, 77.46, 90.9, 102.54, 115.5, 128.22],
      vermelha: [10.93, 15.79, 17.5, 129.1, 151.5, 170.9, 192.5, 213.7],
    },
  },
  {
    id: '25-30',
    rotulo: '25 a 30 kg',
    custos: {
      verde: [7.75, 11.25, 12.45, 66.45, 76.05, 86.25, 97.15, 107.85],
      amarela: [8.86, 12.86, 14.23, 79.74, 91.26, 103.5, 116.58, 129.42],
      vermelha: [11.07, 16.07, 17.79, 132.9, 152.1, 172.5, 194.3, 215.7],
    },
  },
  {
    id: '30-40',
    rotulo: '30 a 40 kg',
    custos: {
      verde: [7.85, 11.45, 12.65, 68.35, 79.65, 89.75, 100.05, 107.95],
      amarela: [8.97, 13.09, 14.46, 82.02, 95.58, 107.7, 120.06, 129.54],
      vermelha: [11.21, 16.36, 18.07, 136.7, 159.3, 179.5, 200.1, 215.9],
    },
  },
  {
    id: '40-50',
    rotulo: '40 a 50 kg',
    custos: {
      verde: [7.95, 11.65, 12.85, 70.95, 81.85, 92.85, 103.45, 111.65],
      amarela: [9.09, 13.31, 14.69, 85.14, 98.22, 111.42, 124.14, 133.98],
      vermelha: [11.36, 16.64, 18.36, 141.9, 163.7, 185.7, 206.9, 223.3],
    },
  },
  {
    id: '50-60',
    rotulo: '50 a 60 kg',
    custos: {
      verde: [8.05, 11.85, 13.05, 75.55, 87.25, 99.05, 110.25, 119.05],
      amarela: [9.2, 13.54, 14.91, 90.66, 104.7, 118.86, 132.3, 142.86],
      vermelha: [11.5, 16.93, 18.64, 151.1, 174.5, 198.1, 220.5, 238.1],
    },
  },
  {
    id: '60-70',
    rotulo: '60 a 70 kg',
    custos: {
      verde: [8.15, 12.05, 13.25, 80.95, 93.75, 105.95, 118.05, 127.45],
      amarela: [9.31, 13.77, 15.14, 97.14, 112.5, 127.14, 141.66, 152.94],
      vermelha: [11.64, 17.21, 18.93, 161.9, 187.5, 211.9, 236.1, 254.9],
    },
  },
  {
    id: '70-80',
    rotulo: '70 a 80 kg',
    custos: {
      verde: [8.25, 12.25, 13.45, 84.65, 97.95, 110.75, 123.35, 133.15],
      amarela: [9.43, 14.0, 15.37, 101.58, 117.54, 132.9, 148.02, 159.78],
      vermelha: [11.79, 17.5, 19.21, 169.3, 195.9, 221.5, 246.7, 266.3],
    },
  },
  {
    id: '80-90',
    rotulo: '80 a 90 kg',
    custos: {
      verde: [8.35, 12.45, 13.65, 94.05, 108.35, 122.95, 136.95, 147.85],
      amarela: [9.54, 14.23, 15.6, 112.86, 130.02, 147.54, 164.34, 177.42],
      vermelha: [11.93, 17.79, 19.5, 188.1, 216.7, 245.9, 273.9, 295.7],
    },
  },
  {
    id: '90-100',
    rotulo: '90 a 100 kg',
    custos: {
      verde: [8.45, 12.65, 13.85, 107.45, 124.85, 140.45, 156.45, 168.85],
      amarela: [9.66, 14.46, 15.83, 128.94, 149.82, 168.54, 187.74, 202.62],
      vermelha: [12.07, 18.07, 19.79, 214.9, 249.7, 280.9, 312.9, 337.7],
    },
  },
  {
    id: '100-125',
    rotulo: '100 a 125 kg',
    custos: {
      verde: [8.55, 12.85, 14.05, 120.15, 138.95, 156.95, 174.85, 188.85],
      amarela: [9.77, 14.69, 16.06, 144.18, 166.74, 188.34, 209.82, 226.62],
      vermelha: [12.21, 18.36, 20.07, 240.3, 277.9, 313.9, 349.7, 377.7],
    },
  },
  {
    id: '125-150',
    rotulo: '125 a 150 kg',
    custos: {
      verde: [8.65, 12.85, 14.25, 127.45, 147.05, 166.55, 185.55, 200.35],
      amarela: [9.89, 14.69, 16.29, 152.94, 176.46, 199.86, 222.66, 240.42],
      vermelha: [12.36, 18.36, 20.36, 254.9, 294.1, 333.1, 371.1, 400.7],
    },
  },
  {
    id: 'mais-150',
    rotulo: 'Mais de 150 kg',
    custos: {
      verde: [8.75, 12.85, 14.45, 167.05, 193.35, 218.45, 243.45, 262.85],
      amarela: [10.0, 14.69, 16.51, 200.46, 232.02, 262.14, 292.14, 315.42],
      vermelha: [12.5, 18.36, 20.64, 334.1, 386.7, 436.9, 486.9, 525.7],
    },
  },
];

function gerarFaixasPeso(): FaixaPesoML[] {
  return TABELA_ENVIO_ML.map((p) => ({
    ...p,
    custos: { verde: [...p.custos.verde], amarela: [...p.custos.amarela], vermelha: [...p.custos.vermelha] },
    estimativa: false,
  }));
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
