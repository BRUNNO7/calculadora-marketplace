# Calculadora de marketplace

Quanto sobra de cada venda no Mercado Livre e na Shopee, e por quanto vender para chegar numa meta.

Site: https://brunno7.github.io/calculadora-marketplace/

## O que faz

- **Tenho o preço**: lucro, margem e markup em ML Clássico, ML Premium e Shopee lado a lado.
- **Tenho uma meta**: a partir do custo e de uma margem % ou lucro em R$, o preço mínimo (lucro zero) e o preço ideal por canal, arredondado para ,90 ou ,99.
- **Tarifas editáveis**: categorias do ML, tabela de envio por peso × preço, Flex, faixas da Shopee, CPF/CNPJ. Tudo fica salvo no navegador, com exportar/importar JSON.

Os valores padrão foram pesquisados em 15/12/2026 e estão em [docs/taxas.md](docs/taxas.md), com fontes e grau de confiança. A especificação completa está em [docs/especificacao.md](docs/especificacao.md).

## Desenvolvimento

```bash
npm install
npm run dev      # servidor local
npm test         # testes do motor de cálculo
npm run build    # gera dist/
```

- `src/engine/`: motor de cálculo puro (sem React), com testes em Vitest.
- `src/ui/`: interface em React.

O deploy no GitHub Pages roda sozinho a cada push na `main` (`.github/workflows/pages.yml`). Em *Settings → Pages*, a origem precisa estar em **GitHub Actions**.

## Créditos

Direção visual feita com a skill [unslop](https://heydamir.design/unslop), de Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0.
