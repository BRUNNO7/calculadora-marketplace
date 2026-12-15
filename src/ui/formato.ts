const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const num2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** R$ 1.234,56 (sinal de menos tipográfico para negativos) */
export const fmtBRL = (v: number) => brl.format(v).replace('-', '−');
/** 1.234,56 sem símbolo, para o cupom */
export const fmtNum = (v: number) => num2.format(v).replace('-', '−');
/** 12,3% */
export const fmtPct = (v: number) => `${num1.format(v).replace('-', '−')}%`;

export function parseNumero(texto: string): number | undefined {
  const t = texto.trim().replace(/\s|R\$|%/g, '');
  if (!t) return undefined;
  // aceita 1.234,56 e 1234.56
  const normal = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t;
  const n = Number(normal);
  return Number.isFinite(n) ? n : undefined;
}

export function paraTexto(v: number | undefined, casas?: number): string {
  if (v === undefined) return '';
  if (casas !== undefined) return v.toFixed(casas).replace('.', ',');
  return String(Math.round(v * 10000) / 10000).replace('.', ',');
}

export function dataBR(iso: string): string {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}
