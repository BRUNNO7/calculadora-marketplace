import { useRef, useState } from 'react';
import { Copy, Download, Plus, Trash2, Upload } from 'lucide-react';
import { ErroConfig, hojeISO, lerConfig } from '../engine/armazenamento';
import { criarConfigPadrao } from '../engine/config-padrao';
import { premiumDe } from '../engine/calculo';
import type { Config } from '../engine/types';
import { CampoNumero, CampoSelecao, Segmentos } from './campos';
import { dataBR, fmtNum, fmtPct } from './formato';

const ICONE = { size: 16, strokeWidth: 1.5, 'aria-hidden': true } as const;

export function Tarifas({ config, aoMudar }: { config: Config; aoMudar: (c: Config) => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmarRestauro, setConfirmarRestauro] = useState(false);
  const arquivo = useRef<HTMLInputElement>(null);

  const editar = (f: (c: Config) => void) => {
    const c = structuredClone(config);
    f(c);
    aoMudar(c);
  };

  const exportar = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tarifas-${hojeISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setMsg('Tarifas copiadas. Cole num arquivo .json para guardar');
    } catch {
      setMsg('O navegador não deixou copiar');
    }
  };

  const importar = async (file: File) => {
    try {
      aoMudar(lerConfig(JSON.parse(await file.text())));
      setMsg('Tarifas importadas');
    } catch (err) {
      setMsg(err instanceof ErroConfig ? err.message : 'Não foi possível ler o arquivo');
    }
  };

  const faixasEnvio = config.ml.faixasPrecoEnvio;
  const rotuloFaixa = (lista: number[], i: number) =>
    i + 1 < lista.length ? `${fmtNum(lista[i])} a ${fmtNum(lista[i + 1] - 0.01)}` : `${fmtNum(lista[i])} ou mais`;

  return (
    <div className="tarifas">
      <section className="painel painel--linha">
        <div>
          <h2>Tabela conferida em {dataBR(config.conferidoEm)}</h2>
          <p className="texto-sec">
            Os marketplaces mudam tarifas várias vezes por ano. Confira na central de vendedores e marque a data
          </p>
        </div>
        <button
          type="button"
          className="botao"
          onClick={() =>
            editar((c) => {
              c.conferidoEm = hojeISO();
            })
          }
        >
          Conferida hoje
        </button>
      </section>

      <section className="painel">
        <h2>Padrões da calculadora</h2>
        <p className="texto-sec">Valores que já vêm preenchidos ao abrir ou limpar a calculadora</p>
        <div className="grade">
          <CampoNumero
            rotulo="Imposto"
            sufixo="%"
            valor={config.padroes.impostoPct}
            aoMudar={(v) => editar((c) => (c.padroes.impostoPct = v ?? 0))}
            dica="Alíquota efetiva informada pelo seu contador"
          />
          <CampoNumero
            rotulo="Embalagem"
            prefixo="R$"
            valor={config.padroes.embalagem}
            aoMudar={(v) => editar((c) => (c.padroes.embalagem = v ?? 0))}
          />
          <CampoNumero
            rotulo="Custo fixo por unidade"
            prefixo="R$"
            valor={config.padroes.custoFixo}
            aoMudar={(v) => editar((c) => (c.padroes.custoFixo = v ?? 0))}
          />
          <CampoNumero
            rotulo="Devoluções"
            sufixo="%"
            valor={config.padroes.devolucaoPct}
            aoMudar={(v) => editar((c) => (c.padroes.devolucaoPct = v ?? 0))}
          />
          <CampoNumero
            rotulo="Anúncios no ML"
            sufixo="%"
            valor={config.padroes.adsMlPct}
            aoMudar={(v) => editar((c) => (c.padroes.adsMlPct = v ?? 0))}
          />
          <CampoNumero
            rotulo="Anúncios na Shopee"
            sufixo="%"
            valor={config.padroes.adsShopeePct}
            aoMudar={(v) => editar((c) => (c.padroes.adsShopeePct = v ?? 0))}
          />
          <CampoSelecao
            rotulo="Arredondar preço sugerido"
            valor={config.padroes.arredondamento}
            aoMudar={(v) => editar((c) => (c.padroes.arredondamento = v))}
            opcoes={[
              { valor: '90', rotulo: 'Para cima, final ,90' },
              { valor: '99', rotulo: 'Para cima, final ,99' },
              { valor: 'nenhum', rotulo: 'Não arredondar' },
            ]}
          />
        </div>
      </section>

      <section className="painel">
        <h2>Mercado Livre · categorias</h2>
        <p className="texto-sec">
          Comissão do Clássico por categoria. Veja a sua no anúncio ou na central de vendedores. O Premium é
          calculado somando a diferença abaixo
        </p>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Categoria</th>
                <th scope="col" className="num">
                  Clássico
                </th>
                <th scope="col" className="num">
                  Premium
                </th>
                <th scope="col">
                  <span className="so-leitor">Remover</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {config.ml.categorias.map((cat, i) => (
                <tr key={cat.id}>
                  <td>
                    <input
                      className="tabela__texto"
                      aria-label="Nome da categoria"
                      value={cat.nome}
                      onChange={(ev) => editar((c) => (c.ml.categorias[i].nome = ev.target.value))}
                    />
                  </td>
                  <td>
                    <CampoNumero
                      rotulo={`${cat.nome} Clássico`}
                      rotuloOculto
                      compacto
                      sufixo="%"
                      valor={cat.classicoPct}
                      aoMudar={(v) => editar((c) => (c.ml.categorias[i].classicoPct = v ?? 0))}
                    />
                  </td>
                  <td>
                    <span className="tabela__calculado">{fmtPct(premiumDe(cat.classicoPct, config))}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="botao-icone"
                      aria-label={`Remover ${cat.nome}`}
                      disabled={config.ml.categorias.length <= 1}
                      onClick={() => editar((c) => c.ml.categorias.splice(i, 1))}
                    >
                      <Trash2 {...ICONE} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="botao-texto"
          onClick={() =>
            editar((c) =>
              c.ml.categorias.push({
                id: `cat-${Date.now().toString(36)}`,
                nome: 'Nova categoria',
                classicoPct: 12,
              }),
            )
          }
        >
          <Plus {...ICONE} />
          Adicionar categoria
        </button>
        <div className="grade">
          <CampoNumero
            rotulo="Premium = Clássico +"
            sufixo="pontos"
            valor={config.ml.diferencaPremiumPct}
            aoMudar={(v) => editar((c) => (c.ml.diferencaPremiumPct = v ?? 0))}
            dica="Ex.: 12% no Clássico vira 17% no Premium"
          />
        </div>
      </section>

      <section className="painel">
        <h2>Mercado Livre · envio</h2>
        <div className="grade">
          <div className="campo">
            <span className="campo__rotulo">Modalidade</span>
            <Segmentos
              rotulo="Modalidade de envio"
              valor={config.ml.modalidade}
              aoMudar={(v) => editar((c) => (c.ml.modalidade = v))}
              opcoes={[
                { valor: 'mercado-envios', rotulo: 'Mercado Envios' },
                { valor: 'flex', rotulo: 'Flex' },
              ]}
            />
          </div>
          <div className="campo">
            <span className="campo__rotulo">Reputação</span>
            <Segmentos
              rotulo="Reputação"
              valor={config.ml.reputacao}
              aoMudar={(v) => editar((c) => (c.ml.reputacao = v))}
              opcoes={[
                { valor: 'verde', rotulo: 'Verde' },
                { valor: 'amarela', rotulo: 'Amarela' },
                { valor: 'vermelha', rotulo: 'Laranja/vermelha' },
              ]}
            />
          </div>
        </div>

        {config.ml.modalidade === 'mercado-envios' ? (
          <>
            <h3>Custo de envio por peso e preço: MercadoLíder, reputação verde ou sem reputação</h3>
            <p className="texto-sec">
              Produtos novos por Full, Coleta e Agência. Tabela oficial do Mercado Livre, conferida em 25/12/2026
              em{' '}
              <a className="link" href="https://www.mercadolivre.com.br/ajuda/40538" target="_blank" rel="noreferrer">
                mercadolivre.com.br/ajuda/40538
              </a>
            </p>
            <div className="tabela-rolagem">
              <table className="tabela tabela--densa">
                <thead>
                  <tr>
                    <th scope="col">Peso</th>
                    {faixasEnvio.map((_, i) => (
                      <th scope="col" className="num" key={i}>
                        {rotuloFaixa(faixasEnvio, i)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {config.ml.faixasPeso.map((p, pi) => (
                    <tr key={p.id} className={p.estimativa ? 'linha-estimativa' : undefined}>
                      <th scope="row">
                        {p.rotulo}
                        {p.estimativa && (
                          <button
                            type="button"
                            className="etiqueta-estimativa"
                            title="Marcar como conferida"
                            onClick={() => editar((c) => (c.ml.faixasPeso[pi].estimativa = false))}
                          >
                            estimativa
                          </button>
                        )}
                      </th>
                      {p.custos.map((v, ci) => (
                        <td key={ci}>
                          <CampoNumero
                            rotulo={`${p.rotulo}, ${rotuloFaixa(faixasEnvio, ci)}`}
                            rotuloOculto
                            compacto
                            casas={2}
                            valor={v}
                            aoMudar={(n) => editar((c) => (c.ml.faixasPeso[pi].custos[ci] = n ?? 0))}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grade">
              <CampoNumero
                rotulo="Reputação amarela"
                sufixo="×"
                valor={config.ml.multiplicadorReputacao.amarela}
                aoMudar={(v) => editar((c) => (c.ml.multiplicadorReputacao.amarela = v ?? 1))}
                dica="Multiplica a tabela verde; estimativa"
              />
              <CampoNumero
                rotulo="Reputação laranja/vermelha"
                sufixo="×"
                valor={config.ml.multiplicadorReputacao.vermelha}
                aoMudar={(v) => editar((c) => (c.ml.multiplicadorReputacao.vermelha = v ?? 1))}
                dica="Multiplica a tabela verde; estimativa"
              />
              <CampoNumero
                rotulo="Limite do envio na primeira faixa"
                sufixo="% do preço"
                valor={config.ml.limiteEnvioPrimeiraFaixaPct}
                aoMudar={(v) => editar((c) => (c.ml.limiteEnvioPrimeiraFaixaPct = v ?? 0))}
              />
            </div>
          </>
        ) : (
          <>
            <h3>Tarifa fixa por unidade no Flex</h3>
            <div className="grade">
              {config.ml.tarifaFixaFlex.map((t, i, l) => (
                <CampoNumero
                  key={i}
                  rotulo={`Preço ${rotuloFaixa(
                    l.map((x) => x.min),
                    i,
                  )}`}
                  prefixo="R$"
                  valor={t.valor}
                  aoMudar={(v) => editar((c) => (c.ml.tarifaFixaFlex[i].valor = v ?? 0))}
                />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="painel">
        <h2>Shopee</h2>
        <div className="campo">
          <span className="campo__rotulo">Perfil do vendedor</span>
          <Segmentos
            rotulo="Perfil do vendedor"
            valor={config.shopee.perfil}
            aoMudar={(v) => editar((c) => (c.shopee.perfil = v))}
            opcoes={[
              { valor: 'cnpj', rotulo: 'CNPJ' },
              { valor: 'cpf', rotulo: 'CPF' },
              { valor: 'cpf-450', rotulo: 'CPF +450 pedidos' },
            ]}
          />
          <div className="campo__dica">
            CPF com mais de 450 pedidos em 90 dias paga R$ {fmtNum(config.shopee.adicionalCpf450)} a mais por item
          </div>
        </div>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Preço do item</th>
                <th scope="col" className="num">
                  Comissão
                </th>
                <th scope="col" className="num">
                  Taxa por item
                </th>
              </tr>
            </thead>
            <tbody>
              {config.shopee.faixas.map((f, i, l) => (
                <tr key={i}>
                  <th scope="row">
                    {rotuloFaixa(
                      l.map((x) => x.min),
                      i,
                    )}
                  </th>
                  <td>
                    <CampoNumero
                      rotulo={`Comissão ${i + 1}`}
                      rotuloOculto
                      compacto
                      sufixo="%"
                      valor={f.comissaoPct}
                      aoMudar={(v) => editar((c) => (c.shopee.faixas[i].comissaoPct = v ?? 0))}
                    />
                  </td>
                  <td>
                    <CampoNumero
                      rotulo={`Taxa por item ${i + 1}`}
                      rotuloOculto
                      compacto
                      prefixo="R$"
                      valor={f.taxaFixa}
                      aoMudar={(v) => editar((c) => (c.shopee.faixas[i].taxaFixa = v ?? 0))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="painel">
        <h2>Backup</h2>
        <p className="texto-sec">
          As tarifas ficam salvas neste navegador. Exporte ou copie para guardar ou levar para outro aparelho
        </p>
        <div className="acoes">
          <button type="button" className="botao" onClick={exportar}>
            <Download {...ICONE} />
            Exportar
          </button>
          <button type="button" className="botao" onClick={() => arquivo.current?.click()}>
            <Upload {...ICONE} />
            Importar
          </button>
          <button type="button" className="botao-texto" onClick={() => void copiar()}>
            <Copy {...ICONE} />
            Copiar
          </button>
          {confirmarRestauro ? (
            <>
              <button
                type="button"
                className="botao botao--perigo"
                onClick={() => {
                  aoMudar(criarConfigPadrao());
                  setConfirmarRestauro(false);
                  setMsg('Tarifas restauradas para o padrão');
                }}
              >
                Confirmar: apagar minhas edições
              </button>
              <button type="button" className="botao-texto" onClick={() => setConfirmarRestauro(false)}>
                Cancelar
              </button>
            </>
          ) : (
            <button
              type="button"
              className="botao-texto botao-texto--perigo"
              onClick={() => setConfirmarRestauro(true)}
            >
              Restaurar padrão
            </button>
          )}
          <input
            ref={arquivo}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(ev) => {
              const f = ev.target.files?.[0];
              if (f) void importar(f);
              ev.target.value = '';
            }}
          />
        </div>
        {msg && (
          <p className="nota" role="status">
            {msg}
          </p>
        )}
      </section>
    </div>
  );
}
