import { describe, expect, it } from 'vitest';
import { diasDesdeConferencia, ErroConfig, lerConfig } from './armazenamento';
import { criarConfigPadrao } from './config-padrao';

describe('lerConfig', () => {
  it('aceita a configuração exportada', () => {
    const c = criarConfigPadrao();
    c.padroes.impostoPct = 8;
    expect(lerConfig(JSON.parse(JSON.stringify(c))).padroes.impostoPct).toBe(8);
  });
  it('preenche chaves que faltam com o padrão', () => {
    const c = JSON.parse(JSON.stringify(criarConfigPadrao()));
    delete c.padroes.arredondamento;
    expect(lerConfig(c).padroes.arredondamento).toBe('90');
  });
  it('recusa arquivo de outro formato', () => {
    expect(() => lerConfig({ foo: 1 })).toThrow(ErroConfig);
  });
  it('recusa valores não numéricos nas tabelas', () => {
    const c = JSON.parse(JSON.stringify(criarConfigPadrao()));
    c.shopee.faixas[0].taxaFixa = 'x';
    expect(() => lerConfig(c)).toThrow(ErroConfig);
  });
});

describe('diasDesdeConferencia', () => {
  it('conta dias corridos', () => {
    const c = criarConfigPadrao();
    c.conferidoEm = '2026-09-01';
    expect(diasDesdeConferencia(c, new Date(2026, 11, 15))).toBe(105);
  });
});
