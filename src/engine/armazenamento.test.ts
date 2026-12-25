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

describe('tabela de envio', () => {
  it('configuração salva antes da tabela oficial recebe a tabela nova', () => {
    const antiga = JSON.parse(JSON.stringify(criarConfigPadrao()));
    delete antiga.ml.versaoTabelaEnvio;
    antiga.ml.versaoTabelaEnvio = 'ml-ajuda-40538-2026-12-25';
    antiga.ml.faixasPeso = [{ id: '6-8', rotulo: '6 a 8 kg', custos: [1, 2, 3, 4, 5, 6, 7, 8], estimativa: true }];
    antiga.padroes.impostoPct = 9;
    const c = lerConfig(antiga);
    expect(c.ml.faixasPeso).toHaveLength(30);
    expect(c.ml.faixasPeso.every((p) => !p.estimativa)).toBe(true);
    expect(c.padroes.impostoPct).toBe(9); // o resto das edições fica
  });
  it('mantém edições feitas sobre a tabela oficial', () => {
    const c0 = criarConfigPadrao();
    c0.ml.faixasPeso[0].custos.verde[0] = 4.99;
    expect(lerConfig(JSON.parse(JSON.stringify(c0))).ml.faixasPeso[0].custos.verde[0]).toBe(4.99);
  });
  it('confere linhas da tabela oficial', () => {
    const pesos = criarConfigPadrao().ml.faixasPeso;
    expect(pesos.find((p) => p.id === '4-5')?.custos.verde).toEqual([6.55, 8.85, 10.25, 19.75, 22.85, 26.05, 29.25, 32.45]);
    expect(pesos.find((p) => p.id === 'mais-150')?.custos.verde[7]).toBe(262.85);
    expect(pesos[0].custos.amarela).toEqual([6.46, 7.83, 9.31, 15.54, 17.94, 20.34, 22.86, 25.98]);
    expect(pesos[0].custos.vermelha).toEqual([8.07, 9.79, 11.64, 25.9, 29.9, 33.9, 38.1, 43.3]);
  });
});

describe('diasDesdeConferencia', () => {
  it('conta dias corridos', () => {
    const c = criarConfigPadrao();
    c.conferidoEm = '2026-09-01';
    expect(diasDesdeConferencia(c, new Date(2026, 11, 15))).toBe(105);
  });
});
