# Soberior — Engenharia de Dados e Soberania Digital

Plataforma de diagnóstico comercial e técnico para avaliar visibilidade de dados, qualidade de sinais, perda de atribuição e oportunidades de governança de dados de marketing.

## Stack

- Next.js 15 com App Router
- TypeScript
- Tailwind CSS
- Componentes estilo shadcn/ui
- React Hook Form
- Zod
- Framer Motion
- @react-pdf/renderer
- Firecrawl API
- localStorage temporario

## Como rodar

Instale as dependencias:

```bash
npm install
```

Crie o arquivo de ambiente:

```bash
cp .env.example .env.local
```

Configure a chave Firecrawl quando quiser usar auditoria real:

```bash
FIRECRAWL_API_KEY=fc-sua-chave
```

Rode em desenvolvimento:

```bash
npm run dev
```

Rotas principais:

- `/`
- `/landing`
- `/app/educacao`
- `/app/calculadora`
- `/app/auditoria`
- `/app/diagnostico`

## Scripts

```bash
npm run build
npm run typecheck
npm run lint
```

## Fluxo

```text
Landing -> Educacao -> Calculadora -> Auditoria -> Diagnostico -> PDF
```

A landing captura um lead inicial e redireciona para `/app/educacao`. A calculadora cria o diagnostico temporario em `localStorage`; a auditoria adiciona o resultado tecnico; o dashboard recalcula scores e permite gerar a proposta PDF.

## Storage temporario

O diagnostico interno fica salvo em:

```text
attribution-loss-platform-diagnostic
```

A landing tambem salva o lead inicial em:

```text
attribution-loss-diagnostic-lead
```

Esses dados sao temporarios e client-side. Em producao, substitua por Supabase, n8n, CRM ou outro fluxo server-side.

## Auditoria Firecrawl

A etapa `/app/auditoria` carrega automaticamente o site informado na calculadora, permite confirmar ou alterar a URL e chama:

```text
POST /api/audit
```

Payload:

```json
{
  "url": "https://exemplo.com"
}
```

Com `FIRECRAWL_API_KEY`, a API faz scrape limitado da home e aplica heuristicas para detectar GTM, GA4, Meta Pixel, TikTok Pixel, Google Ads, dataLayer, cookie banner, Consent Mode, plataforma provavel e possivel checkout externo.

Sem chave, ou se a API externa falhar, o sistema retorna um mock util para manter a call funcionando.

## Dashboard executivo

A rota `/app/diagnostico` le os dados salvos, recalcula os scores e apresenta:

- Dados do lead, segmento, plataforma e site.
- Tracking Maturity Score, Attribution Loss Score, Server-Side Opportunity Score e Lead Fit Score.
- Estimativas financeiras de eventos potencialmente subatribuidos e receita possivelmente invisivel nos relatorios.
- Visualizacoes de maturidade tecnica, qualidade de sinal por plataforma e funil de visibilidade.
- Auditoria tecnica, riscos, evidencias e resumo executivo.
- Plano recomendado e CTA comercial conforme fit do lead.

Se nenhum diagnostico estiver salvo, a tela orienta voltar para `/app/calculadora`.

## Proposta PDF

O botao `Gerar Proposta Comercial` envia o diagnostico para:

```text
POST /api/proposal
```

A API gera um PDF server-side com resumo executivo, scores, diagnostico financeiro, auditoria tecnica, arquitetura recomendada, escopo, cronograma, investimento placeholder, proximos passos e disclaimer obrigatorio.

O PDF e gerado diretamente no Node.js com `@react-pdf/renderer`, sem dependencia de Puppeteer, Chrome, Chromium ou browser headless.

Se a renderizacao falhar, a API retorna JSON com mensagem clara em vez de um arquivo corrompido.

## Scores e estimativas

O motor em `lib/scoring` considera sinais como Meta CAPI, Enhanced Conversions, Consent Mode V2, GA4, GTM, Safari/iOS, investimento em midia, volume de conversoes, checkout externo, CRM, login/cadastro, auditoria tecnica e plataforma de ecommerce.

Classificacao do Lead Fit Score:

- `0-39`: Baixo fit
- `40-69`: Medio fit
- `70-100`: Cliente ideal

Faixas de potencial de recuperacao de atribuicao:

- Conservador: 5% a 8%
- Provavel: 9% a 18%
- Otimista: 19% a 30%

## Estrutura

- `app/page.tsx`: home usando a landing.
- `app/landing/page.tsx`: rota dedicada da landing.
- `app/app/educacao/page.tsx`: educacao interativa para call comercial.
- `app/app/calculadora/page.tsx`: calculadora diagnostica multi-step.
- `app/app/auditoria/page.tsx`: auditoria automatica com Firecrawl e fallback mock.
- `app/app/diagnostico/page.tsx`: dashboard executivo.
- `app/api/audit/route.ts`: API de auditoria.
- `app/api/proposal/route.ts`: API de proposta PDF.
- `components/landing`: componentes da landing.
- `components/education`: modulo de educacao.
- `components/calculator`: modulo de calculadora.
- `components/audit`: modulo de auditoria.
- `components/dashboard`: dashboard executivo.
- `components/proposal`: acoes de proposta.
- `components/ui`: primitivas reutilizaveis.
- `lib/firecrawl`: client e heuristicas Firecrawl.
- `lib/scoring`: scores e estimativas financeiras.
- `lib/pdf`: geracao server-side de PDF.
- `lib/storage`: storage local com protecao SSR.
- `types`: contratos de lead, auditoria, scoring e diagnostico.

## Limitacoes e disclaimers

- As estimativas sao projecoes de perda de atribuicao e qualidade de dados.
- As estimativas nao representam garantia de aumento de vendas, ROAS ou receita.
- A auditoria Firecrawl analisa principalmente a home; eventos de funil precisam de QA tecnico.
- Meta CAPI, Enhanced Conversions e eventos server-side nem sempre sao detectaveis pelo front-end.
- O PDF usa investimento placeholder e deve ser revisado antes de envio comercial real.
- O storage atual e local e temporario; nao deve ser usado como persistencia final de producao.
