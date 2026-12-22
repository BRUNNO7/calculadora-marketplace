import type { CanalId, ChaveCusto, Resultado, ResultadoReverso } from '../engine/types';
import { CHAVES_MARKETPLACE, NOME_CANAL } from '../engine/calculo';
import { fmtBRL, fmtNum, fmtPct } from './formato';

/** Grupos da barra "para onde vai cada real". A ordem é a ordem visual. */
const GRUPOS: { id: string; rotulo: string; chaves: ChaveCusto[] }[] = [
  { id: 'produto', rotulo: 'Produto e operação', chaves: ['produto', 'embalagem', 'custoFixo', 'entrega'] },
  { id: 'marketplace', rotulo: 'Marketplace', chaves: ['comissao', 'taxaFixa', 'envio'] },
  { id: 'imposto', rotulo: 'Imposto', chaves: ['imposto'] },
  { id: 'ads', rotulo: 'Anúncios', chaves: ['ads'] },
  { id: 'devolucao', rotulo: 'Devoluções', chaves: ['devolucao'] },
];

function grupos(r: Resultado) {
  return GRUPOS.map((g) => ({
    ...g,
    valor: r.custos.filter((c) => g.chaves.includes(c.chave)).reduce((s, c) => s + c.valor, 0),
  })).filter((g) => g.valor > 0.004);
}

export function BarraDoReal({ r }: { r: Resultado }) {
  const gs = grupos(r);
  const escala = Math.max(r.preco, r.totalCustos, 0.01);
  const prejuizo = r.lucro < 0;
  const descricao =
    gs.map((g) => `${g.rotulo} ${fmtBRL(g.valor)}`).join(', ') +
    (prejuizo ? `, prejuízo ${fmtBRL(-r.lucro)}` : `, lucro ${fmtBRL(r.lucro)}`);
  return (
    <span className="barra" role="img" aria-label={`Para onde vai o preço: ${descricao}`}>
      <span className="barra__trilho">
        {gs.map((g) => (
          <span
            key={g.id}
            className={`barra__seg barra__seg--${g.id}`}
            style={{ width: `${(g.valor / escala) * 100}%` }}
          />
        ))}
        {!prejuizo && (
          <span className="barra__seg barra__seg--lucro" style={{ width: `${(r.lucro / escala) * 100}%` }} />
        )}
        {prejuizo && <span className="barra__preco" style={{ left: `${(r.preco / escala) * 100}%` }} />}
      </span>
    </span>
  );
}

export function Legenda({ comPrejuizo }: { comPrejuizo?: boolean }) {
  return (
    <ul className="legenda" aria-hidden="true">
      {[...GRUPOS, { id: 'lucro', rotulo: 'Lucro' }].map((g) => (
        <li key={g.id}>
          <span className={`legenda__ponto barra__seg--${g.id}`} />
          {g.rotulo}
        </li>
      ))}
      {comPrejuizo && (
        <li>
          <span className="legenda__traco" />
          Preço de venda, quando os custos passam dele
        </li>
      )}
    </ul>
  );
}

interface LinhaCanalProps {
  canal: CanalId;
  selecionado: boolean;
  aoSelecionar: () => void;
  melhor: boolean;
}

function Numeros({ itens }: { itens: { rotulo: string; valor: string; negativo?: boolean }[] }) {
  return (
    <span className={`canal__numeros canal__numeros--${itens.length}`}>
      {itens.map((i) => (
        <span key={i.rotulo} className="canal__numero">
          <span className="canal__rotulo">{i.rotulo}</span>
          <span className={`canal__valor${i.negativo ? ' negativo' : ''}`}>{i.valor}</span>
        </span>
      ))}
    </span>
  );
}

/** "ML desconta comissão 12% R$ 10,79 + envio R$ 12,95" */
function Descontos({ r }: { r: Resultado }) {
  const partes = r.custos
    .filter((c) => CHAVES_MARKETPLACE.includes(c.chave))
    .map((c) => `${c.rotulo.toLowerCase()}${c.chave === 'comissao' && c.detalhe ? ` ${c.detalhe}` : ''} ${fmtBRL(c.valor)}`);
  return (
    <span>
      {quemRetem(r.canal)} desconta {partes.join(' + ')}
    </span>
  );
}

function Cabeca({ canal, marca }: { canal: CanalId; marca?: string }) {
  return (
    <span className="canal__nome">
      {NOME_CANAL[canal]}
      {marca && <span className="canal__marca">{marca}</span>}
    </span>
  );
}

export function LinhaPreco({ r, ...p }: LinhaCanalProps & { r: Resultado }) {
  const negativo = r.lucro < 0;
  return (
    <button type="button" className="canal" aria-pressed={p.selecionado} onClick={p.aoSelecionar}>
      <Cabeca canal={p.canal} marca={p.melhor ? (negativo ? 'menor prejuízo' : 'maior lucro') : undefined} />
      <Numeros
        itens={[
          { rotulo: 'Você recebe da plataforma', valor: fmtBRL(r.recebido) },
          { rotulo: negativo ? 'Prejuízo' : 'Lucro', valor: fmtBRL(r.lucro), negativo },
        ]}
      />
      <span className="canal__meta">
        <Descontos r={r} />
        <span className={negativo ? 'negativo' : undefined}>margem {fmtPct(r.margemPct)}</span>
      </span>
      <BarraDoReal r={r} />
    </button>
  );
}

export function LinhaMeta({ rr, ...p }: LinhaCanalProps & { rr: ResultadoReverso }) {
  if (!rr.atingivel) {
    return (
      <button type="button" className="canal" aria-pressed={p.selecionado} onClick={p.aoSelecionar}>
        <span className="canal__topo">
          <span className="canal__nome">{NOME_CANAL[p.canal]}</span>
          <span className="canal__valor canal__valor--mudo">Inatingível</span>
        </span>
        <span className="canal__meta">
          <span>
            {rr.margemMaximaPct > 0
              ? `Margem máxima neste canal: ${fmtPct(rr.margemMaximaPct)}`
              : 'Os percentuais já consomem todo o preço'}
          </span>
          {rr.precoMinimo !== null && <span>mínimo {fmtBRL(rr.precoMinimo)}</span>}
        </span>
      </button>
    );
  }
  const r = rr.resultado;
  return (
    <button type="button" className="canal" aria-pressed={p.selecionado} onClick={p.aoSelecionar}>
      <Cabeca canal={p.canal} marca={p.melhor ? 'menor preço' : undefined} />
      <Numeros
        itens={[
          { rotulo: 'Vender por', valor: fmtBRL(rr.precoIdeal) },
          { rotulo: 'Você recebe', valor: fmtBRL(r.recebido) },
          { rotulo: 'Lucro', valor: fmtBRL(r.lucro) },
        ]}
      />
      <span className="canal__meta">
        <Descontos r={r} />
        <span>
          margem {fmtPct(r.margemPct)} · mínimo {rr.precoMinimo !== null ? fmtBRL(rr.precoMinimo) : '—'}
          {rr.precoIdeal !== rr.precoIdealExato && <> · exato {fmtBRL(rr.precoIdealExato)}</>}
        </span>
      </span>
      <BarraDoReal r={r} />
    </button>
  );
}

const quemRetem = (c: CanalId) => (c === 'shopee' ? 'Shopee' : 'ML');

/** Assinatura: o detalhamento como um cupom fiscal. */
export function Cupom({ r, observacao }: { r: Resultado; observacao?: string }) {
  const negativo = r.lucro < 0;
  const taxas = r.custos.filter((c) => CHAVES_MARKETPLACE.includes(c.chave));
  const seus = r.custos.filter((c) => !CHAVES_MARKETPLACE.includes(c.chave));
  const linhaCusto = (c: Resultado['custos'][number], i: number) => (
    <Linha
      key={`${c.chave}-${i}`}
      rotulo={c.detalhe ? `${c.rotulo} ${c.detalhe}` : c.rotulo}
      valor={`−${fmtNum(c.valor)}`}
    />
  );
  return (
    <section className="cupom" aria-label={`Detalhamento ${NOME_CANAL[r.canal]}`}>
      <div className="cupom__papel">
        <p className="cupom__cabeca">{NOME_CANAL[r.canal]}</p>
        <p className="cupom__sub">detalhamento por unidade vendida</p>
        <hr className="cupom__corte" />
        <Linha rotulo="Preço de venda" valor={fmtNum(r.preco)} forte />
        <hr className="cupom__corte" />
        {taxas.map(linhaCusto)}
        <hr className="cupom__corte" />
        <Linha rotulo="Você recebe" valor={fmtNum(r.recebido)} forte />
        <p className="cupom__nota">repasse {r.canal === 'shopee' ? 'da Shopee' : 'do ML'} já sem as taxas</p>
        <hr className="cupom__corte" />
        {seus.map(linhaCusto)}
        <hr className="cupom__corte" />
        <Linha rotulo={negativo ? 'Prejuízo' : 'Sobra'} valor={fmtNum(r.lucro)} forte negativo={negativo} total />
        <div className="cupom__rodape">
          <span>margem {fmtPct(r.margemPct)}</span>
          <span>markup {r.markupPct === null ? '—' : fmtPct(r.markupPct)}</span>
        </div>
        {observacao && <p className="cupom__obs">{observacao}</p>}
      </div>
    </section>
  );
}

function Linha({
  rotulo,
  valor,
  forte,
  negativo,
  total,
}: {
  rotulo: string;
  valor: string;
  forte?: boolean;
  negativo?: boolean;
  total?: boolean;
}) {
  return (
    <div className={`cupom__linha${forte ? ' cupom__linha--forte' : ''}${total ? ' cupom__linha--total' : ''}`}>
      <span className="cupom__rotulo">{rotulo}</span>
      <span className="cupom__pontos" aria-hidden="true" />
      <span className={`cupom__valor${negativo ? ' negativo' : ''}`}>{valor}</span>
    </div>
  );
}
