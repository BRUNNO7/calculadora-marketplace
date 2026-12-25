import { VERSAO_TABELA_ENVIO_ML, criarConfigPadrao } from './config-padrao';
import type { Config } from './types';

const CHAVE = 'calculadora-marketplace:config';

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Mescla um objeto salvo sobre o padrão, mantendo só chaves conhecidas e tipos compatíveis. */
function mesclar<T>(padrao: T, salvo: unknown): T {
  if (Array.isArray(padrao)) return (Array.isArray(salvo) ? salvo : padrao) as T;
  if (ehObjeto(padrao)) {
    if (!ehObjeto(salvo)) return padrao;
    const out: Record<string, unknown> = { ...padrao };
    for (const k of Object.keys(padrao)) {
      if (k in salvo) out[k] = mesclar((padrao as Record<string, unknown>)[k], salvo[k]);
    }
    return out as T;
  }
  if (typeof salvo === typeof padrao) return salvo as T;
  return padrao;
}

export class ErroConfig extends Error {}

/** Valida e normaliza uma configuração vinda de JSON (arquivo importado ou localStorage). */
export function lerConfig(json: unknown): Config {
  if (!ehObjeto(json) || json.versao !== 1 || !ehObjeto(json.ml) || !ehObjeto(json.shopee)) {
    throw new ErroConfig('Arquivo não é uma configuração desta calculadora');
  }
  const c = mesclar(criarConfigPadrao(), json);
  // Tabela de envio salva de uma versão anterior (estimativas da 1ª versão, ou só a reputação verde):
  // troca pela oficial antes de validar, porque o formato pode ser outro.
  if (json.ml.versaoTabelaEnvio !== VERSAO_TABELA_ENVIO_ML) {
    const padrao = criarConfigPadrao().ml;
    c.ml.faixasPrecoEnvio = padrao.faixasPrecoEnvio;
    c.ml.faixasPeso = padrao.faixasPeso;
    c.ml.versaoTabelaEnvio = VERSAO_TABELA_ENVIO_ML;
  }
  const numeros = (xs: unknown[]) => xs.every((x) => typeof x === 'number' && Number.isFinite(x));
  const okCategorias = c.ml.categorias.every(
    (k) => ehObjeto(k) && typeof k.id === 'string' && typeof k.nome === 'string' && numeros([k.classicoPct]),
  );
  const okPesos = c.ml.faixasPeso.every(
    (p) =>
      ehObjeto(p) &&
      typeof p.id === 'string' &&
      ehObjeto(p.custos) &&
      (['verde', 'amarela', 'vermelha'] as const).every((r) => Array.isArray(p.custos[r]) && numeros(p.custos[r])),
  );
  const okShopee = c.shopee.faixas.every((f) => ehObjeto(f) && numeros([f.min, f.comissaoPct, f.taxaFixa]));
  const okFlex = c.ml.tarifaFixaFlex.every((t) => ehObjeto(t) && numeros([t.min, t.valor]));
  if (!okCategorias || !okPesos || !okShopee || !okFlex || !numeros(c.ml.faixasPrecoEnvio)) {
    throw new ErroConfig('Configuração com valores inválidos');
  }
  if (c.ml.categorias.length === 0) c.ml.categorias = criarConfigPadrao().ml.categorias;
  if (c.ml.faixasPeso.length === 0) c.ml.faixasPeso = criarConfigPadrao().ml.faixasPeso;
  return c;
}

export function carregarConfig(): Config {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) return lerConfig(JSON.parse(bruto));
  } catch {
    // configuração corrompida: volta ao padrão
  }
  return criarConfigPadrao();
}

export function salvarConfig(c: Config) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(c));
  } catch {
    // armazenamento indisponível (modo privado): segue só em memória
  }
}

/** Dias desde a data de conferência da tabela. */
export function diasDesdeConferencia(c: Config, hoje = new Date()): number {
  const [a, m, d] = c.conferidoEm.split('-').map(Number);
  const ref = new Date(a, (m ?? 1) - 1, d ?? 1);
  return Math.floor((hoje.getTime() - ref.getTime()) / 86_400_000);
}

export function hojeISO(hoje = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${hoje.getFullYear()}-${p(hoje.getMonth() + 1)}-${p(hoje.getDate())}`;
}
