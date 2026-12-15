import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { paraTexto, parseNumero } from './formato';

interface CampoNumeroProps {
  rotulo: string;
  valor: number | undefined;
  aoMudar: (v: number | undefined) => void;
  prefixo?: string;
  sufixo?: string;
  dica?: ReactNode;
  placeholder?: string;
  compacto?: boolean;
  /** Rótulo só para leitores de tela (em tabelas) */
  rotuloOculto?: boolean;
  destaque?: boolean;
  /** Casas decimais ao exibir; padrão 2 para valores em R$ */
  casas?: number;
}

export function CampoNumero({
  rotulo,
  valor,
  aoMudar,
  prefixo,
  sufixo,
  dica,
  placeholder = '0',
  compacto,
  rotuloOculto,
  destaque,
  casas = prefixo === 'R$' ? 2 : undefined,
}: CampoNumeroProps) {
  const id = useId();
  const [texto, setTexto] = useState(paraTexto(valor, casas));
  const ultimo = useRef(valor);
  useEffect(() => {
    if (valor !== ultimo.current) {
      ultimo.current = valor;
      setTexto(paraTexto(valor, casas));
    }
  }, [valor, casas]);
  return (
    <div className={`campo${compacto ? ' campo--compacto' : ''}${destaque ? ' campo--destaque' : ''}`}>
      <label htmlFor={id} className={rotuloOculto ? 'so-leitor' : 'campo__rotulo'}>
        {rotulo}
      </label>
      <div className="campo__caixa">
        {prefixo && <span className="campo__afixo">{prefixo}</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          placeholder={placeholder}
          onChange={(e) => {
            setTexto(e.target.value);
            const n = parseNumero(e.target.value);
            ultimo.current = n;
            aoMudar(n);
          }}
          onFocus={(e) => e.target.select()}
          onBlur={() => setTexto(paraTexto(parseNumero(texto), casas))}
        />
        {sufixo && <span className="campo__afixo">{sufixo}</span>}
      </div>
      {dica && <div className="campo__dica">{dica}</div>}
    </div>
  );
}

interface Opcao<T extends string> {
  valor: T;
  rotulo: string;
}

export function Segmentos<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
}: {
  rotulo: string;
  opcoes: Opcao<T>[];
  valor: T;
  aoMudar: (v: T) => void;
}) {
  return (
    <div className="segmentos" role="radiogroup" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={valor === o.valor}
          className="segmentos__item"
          onClick={() => aoMudar(o.valor)}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}

export function CampoSelecao<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  dica,
}: {
  rotulo: string;
  opcoes: Opcao<T>[];
  valor: T;
  aoMudar: (v: T) => void;
  dica?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id} className="campo__rotulo">
        {rotulo}
      </label>
      <div className="campo__caixa campo__caixa--selecao">
        <select id={id} value={valor} onChange={(e) => aoMudar(e.target.value as T)}>
          {opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>
      </div>
      {dica && <div className="campo__dica">{dica}</div>}
    </div>
  );
}
