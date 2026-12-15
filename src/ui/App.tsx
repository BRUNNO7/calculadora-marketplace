import { useEffect, useState } from 'react';
import { carregarConfig, diasDesdeConferencia, salvarConfig } from '../engine/armazenamento';
import type { Config } from '../engine/types';
import { Calculadora } from './Calculadora';
import { Tarifas } from './Tarifas';
import { dataBR } from './formato';

type Tela = 'calculadora' | 'tarifas';

export function App() {
  const [config, setConfig] = useState<Config>(carregarConfig);
  const [tela, setTela] = useState<Tela>('calculadora');
  useEffect(() => salvarConfig(config), [config]);

  const dias = diasDesdeConferencia(config);
  const ir = (t: Tela) => {
    setTela(t);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="app">
      <header className="topo">
        <div className="topo__dentro">
          <span className="marca">
            <span className="marca__etiqueta" aria-hidden="true" />
            Calculadora<span className="marca__resto"> de marketplace</span>
          </span>
          <nav className="abas" aria-label="Seções">
            <button type="button" aria-current={tela === 'calculadora' ? 'page' : undefined} onClick={() => ir('calculadora')}>
              Calculadora
            </button>
            <button type="button" aria-current={tela === 'tarifas' ? 'page' : undefined} onClick={() => ir('tarifas')}>
              Tarifas
            </button>
          </nav>
        </div>
      </header>

      <main className="conteudo">
        {dias > 90 && tela === 'calculadora' && (
          <p className="aviso">
            Tarifas conferidas em {dataBR(config.conferidoEm)}, há {dias} dias.{' '}
            <button type="button" className="link" onClick={() => ir('tarifas')}>
              Conferir agora
            </button>
          </p>
        )}
        {tela === 'calculadora' ? (
          <Calculadora config={config} irParaTarifas={() => ir('tarifas')} />
        ) : (
          <Tarifas config={config} aoMudar={setConfig} />
        )}
      </main>

      <footer className="rodape">
        <span>ML: Clássico, Premium, Mercado Envios e Flex · Shopee: tabela por faixa de preço</span>
        <span>Valores de referência; confirme sempre na central de vendedores</span>
      </footer>
    </div>
  );
}
