import { describe, expect, it } from 'vitest';
import { arredondarFinal, calcular, calcularReverso, envioTabelaML, indiceFaixa } from './calculo';
import { criarConfigPadrao } from './config-padrao';
import type { Config, Entrada } from './types';

function cfg(muda?: (c: Config) => void): Config {
  const c = criarConfigPadrao();
  c.padroes.arredondamento = 'nenhum';
  muda?.(c);
  return c;
}

function entrada(parcial: Partial<Entrada> = {}): Entrada {
  return {
    custoProduto: 30,
    embalagem: 0,
    custoFixo: 0,
    impostoPct: 0,
    devolucaoPct: 0,
    adsMlPct: 0,
    adsShopeePct: 0,
    categoriaId: 'padrao',
    faixaPesoId: 'ate-0.3',
    ...parcial,
  };
}

const custo = (r: ReturnType<typeof calcular>, chave: string) =>
  r.custos.filter((c) => c.chave === chave).reduce((s, c) => s + c.valor, 0);

describe('indiceFaixa', () => {
  it('usa limite inferior inclusivo', () => {
    const mins = [0, 19, 49, 79];
    expect(indiceFaixa(mins, 18.99)).toBe(0);
    expect(indiceFaixa(mins, 19)).toBe(1);
    expect(indiceFaixa(mins, 78.99)).toBe(2);
    expect(indiceFaixa(mins, 79)).toBe(3);
    expect(indiceFaixa(mins, 5000)).toBe(3);
  });
});

describe('Mercado Livre, Mercado Envios', () => {
  it('cobra comissão da categoria e envio da tabela 0,3 kg', () => {
    const r = calcular('ml-classico', 100, entrada(), cfg());
    expect(custo(r, 'comissao')).toBeCloseTo(12);
    expect(custo(r, 'envio')).toBeCloseTo(14.95);
    expect(r.lucro).toBeCloseTo(100 - 30 - 12 - 14.95);
    expect(r.margemPct).toBeCloseTo(43.05);
  });

  it('Premium usa a comissão premium', () => {
    const r = calcular('ml-premium', 100, entrada(), cfg());
    expect(custo(r, 'comissao')).toBeCloseTo(17);
  });

  it('limita o envio a 50% do preço na primeira faixa', () => {
    expect(envioTabelaML(10, entrada(), cfg())).toBeCloseTo(5);
    expect(envioTabelaML(18, entrada(), cfg())).toBeCloseTo(5.65);
  });

  it('usa a tabela da reputação', () => {
    expect(envioTabelaML(100, entrada(), cfg((c) => (c.ml.reputacao = 'amarela')))).toBeCloseTo(17.94);
    expect(envioTabelaML(100, entrada(), cfg((c) => (c.ml.reputacao = 'vermelha')))).toBeCloseTo(29.9);
    // abaixo de R$19 o limite de 50% do preço vale para todas
    expect(envioTabelaML(14, entrada(), cfg((c) => (c.ml.reputacao = 'vermelha')))).toBeCloseTo(7);
  });

  it('frete manual substitui a tabela só quando pedido', () => {
    const e = entrada({ freteManual: 9 });
    expect(custo(calcular('ml-classico', 100, e, cfg(), { usarFreteManual: true }), 'envio')).toBe(9);
    expect(custo(calcular('ml-classico', 100, e, cfg()), 'envio')).toBeCloseTo(14.95);
  });

  it('comissão digitada substitui a categoria e o Premium soma 5 pontos', () => {
    const e = entrada({ comissaoOutraPct: 11.5 });
    expect(custo(calcular('ml-classico', 100, e, cfg()), 'comissao')).toBeCloseTo(11.5);
    expect(custo(calcular('ml-premium', 100, e, cfg()), 'comissao')).toBeCloseTo(16.5);
  });

  it('Premium acompanha a diferença configurada', () => {
    const c = cfg((c) => {
      c.ml.categorias[0].classicoPct = 13;
      c.ml.diferencaPremiumPct = 6;
    });
    expect(custo(calcular('ml-premium', 100, entrada(), c), 'comissao')).toBeCloseTo(19);
  });
});

describe('Mercado Livre, frete grátis rápido abaixo de R$ 79', () => {
  const rapido = entrada({ freteGratisRapido: true });
  it('abaixo de R$ 79 cobra a faixa de R$ 79', () => {
    expect(envioTabelaML(50, rapido, cfg())).toBe(12.95);
    expect(envioTabelaML(25, rapido, cfg((c) => (c.ml.reputacao = 'amarela')))).toBe(15.54);
  });
  it('não aplica o limite de metade do preço abaixo de R$ 19', () => {
    expect(envioTabelaML(15, rapido, cfg())).toBe(12.95);
    expect(envioTabelaML(15, entrada(), cfg())).toBe(5.65);
  });
  it('de R$ 79 para cima não muda nada', () => {
    expect(envioTabelaML(100, rapido, cfg())).toBe(envioTabelaML(100, entrada(), cfg()));
  });
  it('marca o envio no cupom e entra no cálculo reverso', () => {
    const r = calcular('ml-classico', 50, rapido, cfg());
    expect(r.custos.find((l) => l.chave === 'envio')?.detalhe).toBe('rápido');
    const rev = calcularReverso('ml-classico', rapido, cfg(), { tipo: 'lucro', valor: 0 });
    expect(rev.atingivel).toBe(true);
    // ponto de lucro zero: custo 30 + envio 12,95 fixo, comissão 12% sobre o preço
    expect(rev.precoMinimo).toBeCloseTo(48.81, 2);
  });
});

describe('Mercado Livre, Flex', () => {
  const flex = () => cfg((c) => (c.ml.modalidade = 'flex'));
  it('cobra tarifa fixa abaixo de R$79 e nada acima', () => {
    expect(custo(calcular('ml-classico', 30, entrada(), flex()), 'taxaFixa')).toBeCloseTo(6.65);
    expect(custo(calcular('ml-classico', 79, entrada(), flex()), 'taxaFixa')).toBe(0);
  });
  it('soma a entrega própria nos dois modos', () => {
    const r = calcular('ml-classico', 100, entrada({ freteManual: 8 }), flex());
    expect(custo(r, 'entrega')).toBe(8);
    // a entrega é paga por você, não descontada pelo ML
    expect(r.recebido).toBeCloseTo(100 - 12);
  });
});

describe('Shopee', () => {
  it('até R$79,99: 20% + R$4,50', () => {
    const r = calcular('shopee', 50, entrada(), cfg());
    expect(custo(r, 'comissao')).toBeCloseTo(10);
    expect(custo(r, 'taxaFixa')).toBeCloseTo(4.5);
  });
  it('faixas de R$80, R$100 e R$200', () => {
    expect(custo(calcular('shopee', 80, entrada(), cfg()), 'taxaFixa')).toBe(16);
    expect(custo(calcular('shopee', 150, entrada(), cfg()), 'taxaFixa')).toBe(20);
    expect(custo(calcular('shopee', 300, entrada(), cfg()), 'taxaFixa')).toBe(26);
    expect(custo(calcular('shopee', 300, entrada(), cfg()), 'comissao')).toBeCloseTo(42);
  });
  it('CPF acima de 450 pedidos soma R$3', () => {
    const c = cfg((c) => (c.shopee.perfil = 'cpf-450'));
    expect(custo(calcular('shopee', 50, entrada(), c), 'taxaFixa')).toBeCloseTo(7.5);
  });
});

describe('valor recebido do marketplace', () => {
  it('ML: preço menos comissão e envio', () => {
    const r = calcular('ml-classico', 100, entrada({ impostoPct: 6 }), cfg());
    expect(r.recebido).toBeCloseTo(100 - 12 - 14.95);
    expect(r.recebido - r.lucro).toBeCloseTo(30 + 6);
  });
  it('Shopee: preço menos comissão e taxa por item', () => {
    const r = calcular('shopee', 50, entrada(), cfg());
    expect(r.recebido).toBeCloseTo(50 - 10 - 4.5);
  });
});

describe('custos comuns', () => {
  it('imposto, anúncios e devoluções incidem sobre o preço', () => {
    const e = entrada({ impostoPct: 6, adsMlPct: 5, adsShopeePct: 3, devolucaoPct: 2, embalagem: 2, custoFixo: 1 });
    const ml = calcular('ml-classico', 100, e, cfg());
    expect(custo(ml, 'imposto')).toBeCloseTo(6);
    expect(custo(ml, 'ads')).toBeCloseTo(5);
    expect(custo(ml, 'devolucao')).toBeCloseTo(2);
    expect(custo(calcular('shopee', 100, e, cfg()), 'ads')).toBeCloseTo(3);
    expect(ml.lucro).toBeCloseTo(100 - 30 - 2 - 1 - 12 - 14.95 - 6 - 5 - 2);
  });
  it('markup é lucro ÷ (produto + embalagem)', () => {
    const r = calcular('ml-classico', 100, entrada({ embalagem: 10 }), cfg());
    expect(r.markupPct).toBeCloseTo((r.lucro / 40) * 100);
  });
});

describe('arredondarFinal', () => {
  it('sobe até o final ,90 ou ,99', () => {
    expect(arredondarFinal(87.43, '90')).toBe(87.9);
    expect(arredondarFinal(87.95, '90')).toBe(88.9);
    expect(arredondarFinal(87.9, '90')).toBe(87.9);
    expect(arredondarFinal(87.43, '99')).toBe(87.99);
    expect(arredondarFinal(87.431, 'nenhum')).toBe(87.44);
  });
});

describe('cálculo reverso', () => {
  it('encontra o preço de margem alvo dentro de uma faixa', () => {
    const c = cfg();
    const r = calcularReverso('ml-classico', entrada({ custoProduto: 50 }), c, { tipo: 'margem', pct: 20 });
    expect(r.atingivel).toBe(true);
    if (!r.atingivel) return;
    // R$100–119,99: P − 0,12P − 14,95 − 50 = 0,2P → P = 64,95 / 0,68 = 95,51 (fora da faixa);
    // R$79–99,99: P − 0,12P − 12,95 − 50 = 0,2P → P = 62,95 / 0,68 = 92,57
    expect(r.precoIdeal).toBeCloseTo(92.58, 2);
    expect(r.resultado.margemPct).toBeGreaterThanOrEqual(20 - 1e-6);
  });

  it('preço mínimo tem lucro zero', () => {
    const r = calcularReverso('shopee', entrada({ custoProduto: 30 }), cfg(), { tipo: 'lucro', valor: 10 });
    expect(r.precoMinimo).not.toBeNull();
    // até R$79,99: 0,8P − 4,5 − 30 = 0 → 43,125 → 43,13
    expect(r.precoMinimo).toBe(43.13);
    if (r.atingivel) expect(r.precoIdeal).toBe(55.63); // 0,8P = 44,5 → 55,625
  });

  it('pula a faixa Shopee de R$80 quando a taxa fixa sobe', () => {
    // custo 55, alvo lucro R$10: até 79,99 → 0,8P = 69,5 → 86,88 (fora da faixa)
    // R$80–99,99: 0,86P − 16 − 55 = 10 → 94,19
    const r = calcularReverso('shopee', entrada({ custoProduto: 55 }), cfg(), { tipo: 'lucro', valor: 10 });
    expect(r.atingivel && r.precoIdeal).toBe(94.19);
  });

  it('arredondamento que cai numa faixa mais cara continua subindo até atingir', () => {
    // custo 49,5 e lucro R$ 10: até 79,99 → 0,8P = 64 → 80,00 (fora); R$80+: 0,86P = 75,5 → 87,79
    // força um caso: lucro 9,5 → 0,8P = 63,5 → 79,375 → arredonda para 79,90 (ainda faixa 1, OK)
    const c = cfg((c) => (c.padroes.arredondamento = '90'));
    const r = calcularReverso('shopee', entrada({ custoProduto: 49.5 }), c, { tipo: 'lucro', valor: 9.5 });
    expect(r.atingivel && r.precoIdeal).toBe(79.9);
    const r2 = calcularReverso('shopee', entrada({ custoProduto: 49.9 }), c, { tipo: 'lucro', valor: 9.5 });
    // 0,8P = 63,9 → 79,875 → 79,90 atinge? 0,8·79,9 − 54,4 = 9,52 → sim
    expect(r2.atingivel && r2.precoIdeal).toBe(79.9);
    const r3 = calcularReverso('shopee', entrada({ custoProduto: 50 }), c, { tipo: 'lucro', valor: 9.6 });
    // 0,8P = 64,1 → 80,125 (fora); faixa 80: 0,86P = 75,6 → 87,91 → arredonda 88,90
    expect(r3.atingivel && r3.precoIdeal).toBe(88.9);
  });

  it('sempre devolve um preço ideal que atinge a meta', () => {
    const c = cfg((c) => (c.padroes.arredondamento = '90'));
    for (let custoProduto = 1; custoProduto < 400; custoProduto += 3.7) {
      for (const canal of ['ml-classico', 'ml-premium', 'shopee'] as const) {
        const e = entrada({ custoProduto, impostoPct: 6, adsMlPct: 3 });
        const r = calcularReverso(canal, e, c, { tipo: 'margem', pct: 15 });
        expect(r.atingivel).toBe(true);
        if (!r.atingivel) continue;
        expect(r.resultado.margemPct).toBeGreaterThanOrEqual(15 - 1e-6);
        expect(r.precoIdeal).toBeGreaterThanOrEqual(r.precoIdealExato);
        // nenhum preço exato um centavo abaixo atinge (é o menor)
        const abaixo = calcular(canal, r.precoIdealExato - 0.01, e, c);
        expect(abaixo.margemPct).toBeLessThan(15);
      }
    }
  });

  it('marca inatingível quando os percentuais somam 100% ou mais', () => {
    const e = entrada({ impostoPct: 40, adsMlPct: 30 });
    const r = calcularReverso('ml-classico', e, cfg(), { tipo: 'margem', pct: 25 });
    expect(r.atingivel).toBe(false);
    if (r.atingivel) return;
    // 100 − 12 − 40 − 30 = 18%
    expect(r.margemMaximaPct).toBeCloseTo(18, 1);
  });
});
