# Especificação

Decisões tomadas em 15/12/2026, antes da primeira versão.

## Escopo

| Decisão | Escolha |
|---|---|
| Para quem | Uso próprio, sem login nem servidor |
| Formato | Calculadora avulsa: nada é salvo por produto |
| Stack | Vite + React + TypeScript, site estático. Motor de cálculo em `src/engine/`, testado com Vitest |
| Publicação | GitHub Pages (deploy automático pela `main`) e artifact privado no claude.ai |
| Idioma e moeda | pt-BR, R$ |

## Cálculos

1. **Preço → lucro**: lucro em R$, margem líquida (lucro ÷ preço) em destaque e markup (lucro ÷ (produto + embalagem)).
   - **Você recebe**: o repasse do marketplace, preço − comissão − taxa por item − envio cobrado por ele. Seus custos (produto, embalagem, imposto, anúncios, devoluções, entrega própria no Flex) saem depois, e o que sobra é o lucro. O cupom mostra as duas etapas.
2. **Reverso**: custo + alvo (margem % ou lucro R$) → por canal:
   - **preço mínimo**: lucro zero, exato;
   - **preço ideal**: menor preço que atinge o alvo, arredondado **para cima** até o final escolhido (padrão ,90; ,99 ou sem arredondar). O valor exato aparece ao lado.
   - O custo do ML e da Shopee muda em degraus por faixa de preço. O motor testa trecho por trecho entre as quebras de faixa e, se o arredondamento cair numa faixa mais cara, continua subindo até a meta ser atingida de novo.
   - Meta inatingível (percentuais ≥ 100% do preço): mostra "inatingível" e a margem máxima possível no canal.
3. **Comparativo**: ML Clássico, ML Premium e Shopee lado a lado, com a barra "para onde vai cada real".

Fase 2 (fora desta versão): promoções/cupons e kits de N unidades.

## Custos considerados

Custo do produto, embalagem, custo fixo rateado por unidade, imposto % (alíquota efetiva única), anúncios % separados por canal (ML e Shopee), provisão de devoluções %. Imposto, anúncios e devoluções incidem sobre o preço de venda.

## Tarifas

Tabela embutida e editável na tela **Tarifas**, salva no `localStorage` do navegador, com exportar/importar JSON e "restaurar padrão". A tela mostra a data em que a tabela foi conferida; depois de 90 dias a calculadora exibe um aviso.

### Mercado Livre

- **Comissão**: por categoria cadastrada pelo usuário (nome + % Clássico). O **Premium é sempre o Clássico + 5 pontos** (12% → 17%), diferença configurável em Tarifas. Vem só "Padrão" 12% / 17%. Na calculadora dá para escolher "Digitar %" e informar só o Clássico.
- **Mercado Envios** (Coleta, Agência, Full; padrão): custo de envio por **faixa de peso × faixa de preço** (R$0 / 19 / 49 / 79 / 100 / 120 / 150 / 200), pelas tabelas oficiais do ML para cada reputação, conferidas em 25/12/2026: verde, MercadoLíder ou sem reputação (https://www.mercadolivre.com.br/ajuda/40538), amarela (https://www.mercadolivre.com.br/ajuda/40545) e laranja ou vermelha (https://www.mercadolivre.com.br/ajuda/40547). São 30 faixas de peso, de "até 0,3 kg" a "mais de 150 kg". Na primeira faixa, o envio fica limitado a 50% do preço. Configurações salvas com uma tabela anterior recebem as oficiais automaticamente.
- **Frete grátis abaixo de R$ 79** (seletor no painel do Mercado Livre, só Mercado Envios): "Padrão" (o ML oferece o frete grátis padrão de R$ 19 a R$ 78,99; vale a tabela normal) ou "Rápido" (você oferece o frete grátis rápido e paga, abaixo de R$ 79, o custo da coluna R$ 79 a R$ 99,99 da sua reputação, sem o limite de 50% do preço). Conferido nas tabelas "Custos por oferecer frete grátis rápido para produtos abaixo de R$ 79" das três páginas oficiais. De R$ 79 para cima não muda nada. Vale também no cálculo por meta.
- **Envio exato manual** (opcional): substitui a tabela só no cálculo preço → lucro, porque no reverso o envio muda com a faixa de preço.
- **Flex**: tarifa fixa por unidade abaixo de R$79 (R$6,25 / 6,65 / 7,75) mais o custo da entrega própria informado.

### Shopee

- Até R$79,99: 20% + R$4,50 por item. R$80–99,99: 14% + R$16. R$100–199,99: 14% + R$20. R$200 ou mais: 14% + R$26. Frete grátis obrigatório, sem teto de comissão.
- Perfil: CNPJ (padrão), CPF, ou CPF com mais de 450 pedidos em 90 dias (+R$3 por item).

Fontes e grau de confiança de cada número: [taxas.md](taxas.md).

## Visual

Direção definida com a skill unslop:

- **Produto**: calculadora para vendedor de ML/Shopee saber quanto sobra de cada venda e por quanto vender.
- **Caráter**: exato, direto, de balcão.
- **Mundo**: etiqueta de preço, cupom fiscal, balcão. Superfícies em grafite neutro; um acento amarelo-etiqueta.
- **Momento**: barra "para onde vai cada real" por canal. O lucro é o único segmento colorido; os custos ficam em tons do grafite.
- **Assinatura**: o detalhamento como cupom fiscal, em IBM Plex Mono, com pontilhado e bordas serrilhadas.
- Tema claro e escuro conforme o sistema; layout pensado primeiro para o celular.
