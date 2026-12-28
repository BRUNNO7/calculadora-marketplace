import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CANAIS, NOME_CANAL, calcular, calcularReverso, entradaInicial, premiumDe } from '../engine/calculo';
import type { Alvo, CanalId, Config, Entrada } from '../engine/types';
import { CampoNumero, CampoSelecao, Segmentos } from './campos';
import { Cupom, Legenda, LinhaMeta, LinhaPreco } from './Resultados';
import { fmtPct } from './formato';

type Modo = 'preco' | 'meta';

const NOME_PERFIL = { cnpj: 'CNPJ', cpf: 'CPF', 'cpf-450': 'CPF acima de 450 pedidos' } as const;
const NOME_REPUTACAO = { verde: 'verde', amarela: 'amarela', vermelha: 'laranja ou vermelha' } as const;

export function Calculadora({ config, irParaTarifas }: { config: Config; irParaTarifas: () => void }) {
  const [modo, setModo] = useState<Modo>('preco');
  const [entrada, setEntrada] = useState<Entrada>(() => ({ ...entradaInicial(config), custoProduto: 35 }));
  const [preco, setPreco] = useState<number | undefined>(89.9);
  const [tipoAlvo, setTipoAlvo] = useState<Alvo['tipo']>('margem');
  const [valorAlvo, setValorAlvo] = useState<number | undefined>(20);
  const [outraComissao, setOutraComissao] = useState(false);
  const [canalSel, setCanalSel] = useState<CanalId>('ml-classico');

  const muda = <K extends keyof Entrada>(k: K) => (v: Entrada[K]) => setEntrada((e) => ({ ...e, [k]: v }));
  const num = (k: keyof Entrada) => (v: number | undefined) => setEntrada((e) => ({ ...e, [k]: v ?? 0 }));

  const flex = config.ml.modalidade === 'flex';
  const categoriaValida = config.ml.categorias.some((c) => c.id === entrada.categoriaId);
  const pesoValido = config.ml.faixasPeso.some((p) => p.id === entrada.faixaPesoId);
  const e: Entrada = {
    ...entrada,
    categoriaId: categoriaValida ? entrada.categoriaId : (config.ml.categorias[0]?.id ?? ''),
    faixaPesoId: pesoValido ? entrada.faixaPesoId : (config.ml.faixasPeso[0]?.id ?? ''),
    comissaoOutraPct: outraComissao ? (entrada.comissaoOutraPct ?? 0) : undefined,
  };
  const temCusto = e.custoProduto > 0;

  const porPreco = useMemo(
    () =>
      preco && preco > 0
        ? CANAIS.map((c) => calcular(c, preco, e, config, { usarFreteManual: true }))
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [preco, JSON.stringify(e), config],
  );

  const alvo: Alvo | null =
    valorAlvo === undefined
      ? null
      : tipoAlvo === 'margem'
        ? { tipo: 'margem', pct: valorAlvo }
        : { tipo: 'lucro', valor: valorAlvo };
  const porMeta = useMemo(
    () => (alvo && temCusto ? CANAIS.map((c) => calcularReverso(c, e, config, alvo)) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(alvo), JSON.stringify(e), config, temCusto],
  );

  let melhor: CanalId | null = null;
  if (modo === 'preco' && porPreco) {
    melhor = porPreco.reduce((a, b) => (b.lucro > a.lucro ? b : a)).canal;
  } else if (modo === 'meta' && porMeta) {
    const ok = porMeta.filter((r) => r.atingivel);
    if (ok.length) melhor = ok.reduce((a, b) => (b.atingivel && a.atingivel && b.precoIdeal < a.precoIdeal ? b : a)).canal;
  }

  const resultadoSel =
    modo === 'preco'
      ? porPreco?.find((r) => r.canal === canalSel)
      : (() => {
          const rr = porMeta?.find((r) => r.canal === canalSel);
          return rr?.atingivel ? rr.resultado : undefined;
        })();

  const observacao =
    canalSel !== 'shopee' && !flex && e.freteManual !== undefined && modo === 'preco'
      ? 'Envio pelo valor que você digitou'
      : canalSel !== 'shopee' && !flex && e.freteManual !== undefined && modo === 'meta'
        ? 'Na meta o envio vem da tabela, porque muda com a faixa de preço'
        : undefined;

  const opcoesCategoria = config.ml.categorias.map((c) => ({
    valor: c.id,
    rotulo: `${c.nome} · ${fmtPct(c.classicoPct)} / ${fmtPct(premiumDe(c.classicoPct, config))}`,
  }));

  const usarComissaoDigitada = (sim: boolean) => {
    setOutraComissao(sim);
    if (sim) {
      // parte dos valores da categoria atual, para só ajustar
      const cat = config.ml.categorias.find((c) => c.id === e.categoriaId) ?? config.ml.categorias[0];
      setEntrada((x) => ({
        ...x,
        comissaoOutraPct: x.comissaoOutraPct ?? cat?.classicoPct,
      }));
    }
  };

  const limpar = () => {
    setEntrada(entradaInicial(config));
    setPreco(undefined);
    setOutraComissao(false);
  };

  return (
    <div className="calc">
      <div className="calc__entrada">
        <section className="painel">
          <Segmentos
            rotulo="Tipo de cálculo"
            valor={modo}
            aoMudar={setModo}
            opcoes={[
              { valor: 'preco', rotulo: 'Tenho o preço' },
              { valor: 'meta', rotulo: 'Tenho uma meta' },
            ]}
          />
          {modo === 'preco' ? (
            <CampoNumero rotulo="Preço de venda" prefixo="R$" valor={preco} aoMudar={setPreco} destaque />
          ) : (
            <div className="grade grade--meta">
              <Segmentos
                rotulo="Tipo de meta"
                valor={tipoAlvo}
                aoMudar={setTipoAlvo}
                opcoes={[
                  { valor: 'margem', rotulo: 'Margem' },
                  { valor: 'lucro', rotulo: 'Lucro em R$' },
                ]}
              />
              <CampoNumero
                rotulo={tipoAlvo === 'margem' ? 'Margem desejada' : 'Lucro desejado por unidade'}
                prefixo={tipoAlvo === 'lucro' ? 'R$' : undefined}
                sufixo={tipoAlvo === 'margem' ? '%' : undefined}
                valor={valorAlvo}
                aoMudar={setValorAlvo}
                destaque
              />
            </div>
          )}
        </section>

        <section className="painel">
          <div className="painel__cabeca">
            <h2>Custos</h2>
            <button type="button" className="botao-texto" onClick={limpar}>
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
              Limpar
            </button>
          </div>
          <div className="grade">
            <CampoNumero rotulo="Produto" prefixo="R$" valor={e.custoProduto || undefined} aoMudar={num('custoProduto')} />
            <CampoNumero rotulo="Embalagem" prefixo="R$" valor={e.embalagem || undefined} aoMudar={num('embalagem')} />
            <CampoNumero
              rotulo="Custo fixo por unidade"
              prefixo="R$"
              valor={e.custoFixo || undefined}
              aoMudar={num('custoFixo')}
            />
            <CampoNumero rotulo="Imposto" sufixo="%" valor={e.impostoPct || undefined} aoMudar={num('impostoPct')} />
            <CampoNumero rotulo="Anúncios no ML" sufixo="%" valor={e.adsMlPct || undefined} aoMudar={num('adsMlPct')} />
            <CampoNumero
              rotulo="Anúncios na Shopee"
              sufixo="%"
              valor={e.adsShopeePct || undefined}
              aoMudar={num('adsShopeePct')}
            />
            <CampoNumero
              rotulo="Devoluções"
              sufixo="%"
              valor={e.devolucaoPct || undefined}
              aoMudar={num('devolucaoPct')}
            />
          </div>
        </section>

        <section className="painel">
          <div className="painel__cabeca">
            <h2>Mercado Livre</h2>
            <button type="button" className="botao-texto" onClick={irParaTarifas}>
              {flex ? 'Flex' : 'Mercado Envios'} · reputação {NOME_REPUTACAO[config.ml.reputacao]}
            </button>
          </div>
          <div className="grade">
            <div className="campo">
              <span className="campo__rotulo">Comissão</span>
              <Segmentos
                rotulo="Comissão do Mercado Livre"
                valor={outraComissao ? 'digitada' : 'categoria'}
                aoMudar={(v) => usarComissaoDigitada(v === 'digitada')}
                opcoes={[
                  { valor: 'categoria', rotulo: 'Pela categoria' },
                  { valor: 'digitada', rotulo: 'Digitar %' },
                ]}
              />
            </div>
            {outraComissao ? (
              <div className="grade grade--par">
                <CampoNumero
                  rotulo="Clássico"
                  sufixo="%"
                  valor={entrada.comissaoOutraPct}
                  aoMudar={(v) => setEntrada((x) => ({ ...x, comissaoOutraPct: v }))}
                />
                <div className="campo">
                  <span className="campo__rotulo">Premium</span>
                  <div className="campo__caixa campo__caixa--calculado" aria-live="polite">
                    <span className="campo__calculado">{fmtPct(premiumDe(e.comissaoOutraPct ?? 0, config))}</span>
                  </div>
                  <div className="campo__dica">Clássico + {fmtPct(config.ml.diferencaPremiumPct)}</div>
                </div>
              </div>
            ) : (
              <CampoSelecao
                rotulo="Categoria"
                valor={e.categoriaId}
                opcoes={opcoesCategoria}
                aoMudar={muda('categoriaId')}
              />
            )}
            {flex ? (
              <CampoNumero
                rotulo="Custo da sua entrega"
                prefixo="R$"
                valor={e.freteManual}
                aoMudar={muda('freteManual')}
                dica="No Flex a entrega é sua; a tarifa fixa abaixo de R$ 79 entra sozinha"
              />
            ) : (
              <>
                <CampoSelecao
                  rotulo="Peso do pacote"
                  valor={e.faixaPesoId}
                  aoMudar={muda('faixaPesoId')}
                  opcoes={config.ml.faixasPeso.map((p) => ({
                    valor: p.id,
                    rotulo: p.estimativa ? `${p.rotulo} · estimativa` : p.rotulo,
                  }))}
                  dica="Maior entre o peso real e o cubado"
                />
                <CampoNumero
                  rotulo="Envio exato, se souber"
                  prefixo="R$"
                  placeholder="pela tabela"
                  valor={e.freteManual}
                  aoMudar={muda('freteManual')}
                  dica="Vale só no cálculo por preço"
                />
                <div className="campo">
                  <span className="campo__rotulo">Frete grátis abaixo de R$ 79</span>
                  <Segmentos
                    rotulo="Frete grátis abaixo de R$ 79"
                    valor={e.freteGratisRapido ? 'rapido' : 'padrao'}
                    aoMudar={(v) => setEntrada((x) => ({ ...x, freteGratisRapido: v === 'rapido' }))}
                    opcoes={[
                      { valor: 'padrao', rotulo: 'Padrão' },
                      { valor: 'rapido', rotulo: 'Rápido' },
                    ]}
                  />
                  <div className="campo__dica">
                    {e.freteGratisRapido
                      ? 'Você oferece o rápido e paga o envio da faixa de R$ 79'
                      : 'O ML oferece o padrão de R$ 19 a R$ 78,99'}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="painel painel--linha">
          <h2>Shopee</h2>
          <button type="button" className="botao-texto" onClick={irParaTarifas}>
            {NOME_PERFIL[config.shopee.perfil]} · frete grátis
          </button>
        </section>
      </div>

      <div className="calc__saida" aria-live="polite">
        <section className="painel painel--resultado">
          <div className="painel__cabeca">
            <h2>{modo === 'preco' ? 'Quanto sobra em cada canal' : 'Por quanto vender em cada canal'}</h2>
          </div>
          {modo === 'preco' && !porPreco && <Vazio texto="Digite o preço de venda para comparar os canais" />}
          {modo === 'meta' && !porMeta && (
            <Vazio texto={temCusto ? 'Digite a meta para ver os preços' : 'Digite o custo do produto para calcular o preço'} />
          )}
          {modo === 'preco' && porPreco && (
            <div className="canais">
              {porPreco.map((r) => (
                <LinhaPreco
                  key={r.canal}
                  canal={r.canal}
                  r={r}
                  melhor={melhor === r.canal}
                  selecionado={canalSel === r.canal}
                  aoSelecionar={() => setCanalSel(r.canal)}
                />
              ))}
            </div>
          )}
          {modo === 'meta' && porMeta && (
            <div className="canais">
              {porMeta.map((rr) => (
                <LinhaMeta
                  key={rr.canal}
                  canal={rr.canal}
                  rr={rr}
                  melhor={melhor === rr.canal}
                  selecionado={canalSel === rr.canal}
                  aoSelecionar={() => setCanalSel(rr.canal)}
                />
              ))}
            </div>
          )}
          {(porPreco || porMeta) && (
            <Legenda comPrejuizo={modo === 'preco' && !!porPreco?.some((r) => r.lucro < 0)} />
          )}
        </section>

        {resultadoSel && <Cupom r={resultadoSel} observacao={observacao} />}
        {!resultadoSel && modo === 'meta' && porMeta && (
          <p className="nota">Sem detalhamento: a meta é inatingível em {NOME_CANAL[canalSel]}</p>
        )}
      </div>
    </div>
  );
}

function Vazio({ texto }: { texto: string }) {
  return <p className="vazio">{texto}</p>;
}
