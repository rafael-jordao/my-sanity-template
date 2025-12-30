# My Sanity Template

Template de Next.js 15 com Sanity CMS integrado, utilizando ISR (Incremental Static Regeneration) para geração de páginas dinâmicas baseado em tipos de página.

## 🚀 Recursos

- **Next.js 15** com App Router e React 19
- **Sanity CMS** integrado com Studio
- **ISR** para performance otimizada
- **TypeScript** totalmente configurado
- **Tailwind CSS v4** para estilização
- **Sistema de Páginas Tipadas**:
  - Página Homepage
  - Página About Us
  - Sistema extensível para novos tipos
- **A/B Testing integrado** com Statsig
- **SEO** configurado dinamicamente por página
- **Studio do Sanity** acessível em `/studio`
- **Portable Text** para conteúdo rico

## 📋 Pré-requisitos

- Node.js 20+
- pnpm (recomendado)
- **Conta no Statsig** (para A/B Testing)

## 🧪 Sistema de A/B Testing

O template inclui um sistema completo de A/B Testing integrado com [Statsig](https://www.statsig.com), permitindo testar diferentes versões de páginas sem impacto na performance.

### ⚙️ Como Funciona

O sistema utiliza:

1. **Middleware Edge**: Intercepta requests e escolhe a variante correta
2. **Sanity CMS**: Gerencia diferentes versões das páginas
3. **Statsig**: Controla qual versão mostrar para cada usuário
4. **Cookie de Identificação**: Mantém consistência entre sessões

### 🔧 Configuração do A/B Testing

#### 1. Configure o Statsig

Adicione as variáveis de ambiente no `.env.local`:

```env
# Statsig Configuration
STATSIG_SERVER_SECRET=your_statsig_server_secret_key
# OU
STATSIG_SERVER_API_KEY=your_statsig_server_api_key
```

#### 2. Crie um Experimento no Statsig

1. Acesse o [console do Statsig](https://console.statsig.com)
2. Crie um novo **Experiment**
3. Configure as variantes com um parâmetro `template`:
   - **Grupo de Controle**: `template: "original"`
   - **Grupo de Teste**: `template: "variant_b"`
4. Anote o **Experiment Key** (ex: `homepage_experiment`)

#### 3. Configure as Páginas no Sanity

No Studio do Sanity (`/studio`):

1. **Crie a página principal** (ex: Homepage):

   - Título: "Homepage - Original"
   - Slug: `/home-original` (slug interno)
   - **Habilitar A/B Test**: ✅
   - **Shared Slug**: `/` (URL pública que o usuário acessa)
   - **Experiment Key**: `homepage_experiment`
   - **Variant Key**: `original`

2. **Crie a página variante** (ex: Homepage B):
   - Título: "Homepage - Variant B"
   - Slug: `/home-variant-b` (slug interno)
   - **Habilitar A/B Test**: ✅
   - **Shared Slug**: `/` (mesmo da página principal)
   - **Experiment Key**: `homepage_experiment` (mesmo da principal)
   - **Variant Key**: `variant_b`

### 🎯 Campos de A/B Testing

Cada página que participa de um A/B test tem os seguintes campos:

| Campo               | Descrição                        | Exemplo                   |
| ------------------- | -------------------------------- | ------------------------- |
| **Enable A/B Test** | Habilita esta página para testes | `true`                    |
| **Shared Slug**     | URL pública que o usuário acessa | `/`, `/about`, `/contact` |
| **Experiment Key**  | Chave do experimento no Statsig  | `homepage_experiment`     |
| **Variant Key**     | Variante específica desta página | `original`, `variant_b`   |

### 🔄 Fluxo de Funcionamento

1. **Usuário acessa** uma URL pública (ex: `/`)
2. **Middleware** intercepta o request
3. **Busca no Sanity** todas as páginas que compartilham esse Shared Slug
4. **Consulta o Statsig** para determinar qual variante mostrar
5. **Faz rewrite** para o slug interno da página escolhida
6. **Página é renderizada** normalmente pelo Next.js

```mermaid
sequenceDiagram
    participant U as Usuário
    participant M as Middleware
    participant S as Sanity
    participant St as Statsig
    participant N as Next.js

    U->>M: GET /
    M->>S: Buscar páginas com sharedSlug="/"
    S->>M: [home-original, home-variant-b]
    M->>St: Qual variante para este usuário?
    St->>M: variant_b
    M->>N: Rewrite para /home-variant-b
    N->>U: Renderiza página variante
```

### 🎮 Exemplo Prático

**Scenario**: Testar duas versões da homepage

1. **No Statsig**:

   - Experimento: `homepage_redesign`
   - Variantes: `original` (50%) e `new_design` (50%)

2. **No Sanity**:

   **Página A** (Original):

   ```
   Título: Homepage Original
   Slug: /homepage-original
   Shared Slug: /
   Experiment Key: homepage_redesign
   Variant Key: original
   ```

   **Página B** (Nova):

   ```
   Título: Homepage Nova
   Slug: /homepage-redesign
   Shared Slug: /
   Experiment Key: homepage_redesign
   Variant Key: new_design
   ```

3. **Resultado**:
   - 50% dos usuários verão a versão original
   - 50% dos usuários verão o novo design
   - Ambos acessam a mesma URL: `/`
   - O Statsig rastreia conversões e métricas

### 🔒 Recursos Avançados

#### Cookies de Identificação Anônima

- Usuários recebem um `anon_id` único
- Garante experiência consistente entre sessões
- Cookie HTTP-only, seguro e com 1 ano de duração

#### Edge Runtime Compatível

- **sanityEdgeFetch**: Versão otimizada para Edge Runtime
- Funciona com Middleware do Next.js
- Cache inteligente por região (10 minutos padrão)

#### Fallback Inteligente

- Se Statsig não responder → usa primeira página
- Se só existe uma página → pula A/B test
- Se configuração inválida → usa fallback seguro

### 🚫 Limitações

- **Edge Runtime**: Middleware roda no Edge, não no Node.js
- **Client-side**: A escolha da variante acontece no servidor
- **Revalidação**: Cache de 10 minutos para consultas Sanity no Edge

### 📊 Monitoramento

Para monitorar seus A/B tests:

1. **Console Statsig**: Visualize métricas em tempo real
2. **Logs do Next.js**: Acompanhe escolhas de variantes
3. **Network Tab**: Verifique rewrites na aba Network do DevTools

```bash
# Logs no terminal durante desenvolvimento
[middleware] AB-test docs for / [...]
[middleware] chosen variant for / → slug = /home-variant-b variantKey = new_design
```

## 🛠️ Função sanityFetch

A função `sanityFetch` é uma abstração limpa e tipada para buscar dados do Sanity com suporte a ISR nativo do Next.js.

### Características

- **TypeScript Genérico**: Suporte a tipos personalizados para o retorno
- **ISR Nativo**: Usa o sistema `next` do Next.js 15 para cache e revalidação
- **Server-Only**: Executado apenas no servidor para segurança
- **Error Handling**: Tratamento robusto de erros com logs detalhados
- **CDN Desabilitado**: Configurado para ISR otimizado

### Interface da Função

```typescript
type SanityFetchOptions = {
  query: string; // Query GROQ
  params?: QueryParams; // Parâmetros da query
  revalidate?: number | false; // Tempo de revalidação (padrão: 60s)
  tags?: string[]; // Tags para cache do Next.js
};

// Uso genérico com tipagem
await sanityFetch<TipoRetorno>(options);
```

### Exemplos de Uso

```typescript
// Busca básica com revalidação padrão (60s)
const data = await sanityFetch<IHomepage>({
  query: homepageQuery,
  params: { id: 'homepage' },
});

// Cache estático (sem revalidação)
const staticData = await sanityFetch({
  query: '*[_type == "settings"][0]',
  revalidate: false,
});

// Com tags para invalidação seletiva
const pageData = await sanityFetch({
  query: pageQuery,
  params: { slug },
  revalidate: 3600, // 1 hora
  tags: ['pages', `page-${slug}`],
});

// Revalidação rápida para dados dinâmicos
const liveData = await sanityFetch({
  query: '*[_type == "news"] | order(_createdAt desc)',
  revalidate: 60, // 1 minuto
  tags: ['news'],
});
```

## � Script create-schema.sh

O projeto inclui um script automatizado para gerar schemas, interfaces TypeScript e queries GROQ de forma consistente.

### Como Usar

```bash
# Tornar o script executável (apenas uma vez)
chmod +x create-schema.sh

# Criar um object (para reutilização)
./create-schema.sh --type object --name testimonial

# Criar um document (entidade standalone)
./create-schema.sh --type document --name blogPost

# Criar uma page (página tipada)
./create-schema.sh --type page --name contactPage
```

### O que o Script Faz

**Para cada tipo, cria automaticamente:**

1. **Schema Sanity**: Arquivo `.studio.ts` na pasta apropriada
2. **Interface TypeScript**: Arquivo `I[Nome].ts` com tipos adequados
3. **Query GROQ**: Fragment ou query completa dependendo do tipo

### Tipos Disponíveis

| Tipo       | Onde cria                  | Exemplo              | Uso                       |
| ---------- | -------------------------- | -------------------- | ------------------------- |
| `object`   | `sanity/schema/objects/`   | `button`, `seo`      | Componentes reutilizáveis |
| `document` | `sanity/schema/documents/` | `blogPost`, `author` | Entidades independentes   |
| `page`     | `sanity/schema/pages/`     | `contact`, `about`   | Páginas do site           |

### Estrutura Gerada

```bash
# Para: ./create-schema.sh --type document --name product

# ✅ Schema
sanity/schema/documents/product.studio.ts
export const productType = defineType({ ... })

# ✅ Interface
lib/sanity/types/IProduct.ts
export interface IProduct { ... }

# ✅ Query
lib/sanity/queries/fragments/product.ts
export const GROQProductQuery = groq`...`
```

### Passos Manuais Após Execução

O script exibe instruções sobre os passos manuais necessários:

- **Objects/Documents**: Adicionar ao `sanity/schema/index.ts`
- **Pages**: Adicionar ao `sanity/schema/pages/index.studio.ts` e `lib/routing/pageTypes.ts`
- **Pages**: Criar componente em `components/pages/Page[Nome].tsx`

## �🛠️ Instalação

1. Clone o projeto
2. Instale as dependências:

   ```bash
   pnpm install
   ```

3. Configure as variáveis de ambiente no `.env.local`:

   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
   NEXT_PUBLIC_SANITY_DATASET=production
   NEXT_PUBLIC_SANITY_API_VERSION=2023-08-01
   SANITY_API_READ_TOKEN=your_read_token_here

   # Para A/B Testing (opcional)
   STATSIG_SERVER_SECRET=your_statsig_server_secret_key
   ```

## 🚦 Como usar

### Desenvolvimento

```bash
# Servidor de desenvolvimento Next.js com Turbopack
pnpm dev

# Ou executar apenas o Sanity Studio
pnpm sanity
```

O projeto estará disponível em:

- **Site**: `http://localhost:3000`
- **Studio Sanity**: `http://localhost:3000/studio`

### Criar uma Nova Página

1. Acesse `/studio`
2. Escolha o tipo de página que deseja criar:
   - **Homepage**: Para página inicial
   - **About Us**: Para página sobre
3. Preencha os campos obrigatórios:
   - Título da página
   - Slug (gerado automaticamente, mas editável)
     - Para homepage: deixe vazio ou use `/`
     - Para outras páginas: use o path desejado (ex: `/about`, `/contact`)
   - Configurações de SEO (opcional)
   - Conteúdo específico do tipo de página
4. Publique a página
5. Sua página estará disponível no caminho configurado no slug

## 🏗️ Arquitetura

### Arquitetura

O projeto utiliza um sistema tipado e modular para diferentes tipos de páginas:

- **Tipos Disponíveis**: Configurados em `lib/routing/pageTypes.ts`
- **Schemas Sanity**: Localizados em `sanity/schema/pages/`
- **Componentes**: Localizados em `components/pages/`
- **Queries**: Organizadas em `lib/sanity/queries/`
- **Tipos TypeScript**: Definidos em `lib/sanity/types/`

### A/B Testing Architecture

O sistema de A/B Testing utiliza uma arquitetura serverless Edge-compatible:

- **middleware.ts**: Intercepta requests e resolve variantes
- **sanityEdgeFetch**: Função otimizada para Edge Runtime
- **lib/statsig/edge.ts**: Integrações Edge-safe com Statsig
- **Page Settings**: Configurações de A/B test por página no Sanity

### Schemas Sanity

- **Homepage**: Schema específico para página inicial (`homepage.studio.ts`)
- **About Us**: Schema para página sobre (`aboutUs.studio.ts`)
- **Page Settings**: Configurações comuns (título, slug, SEO)
- **SEO Object**: Configurações de meta tags e Open Graph
- **Fragmentos**: Queries reutilizáveis para configurações comuns

### Componentes Next.js

- `app/[[...slug]]/page.tsx`: Rota catch-all que gerencia todas as páginas
- `components/pages/`: Componentes específicos para cada tipo de página
- `app/studio/[[...index]]/page.tsx`: Studio do Sanity incorporado
- `lib/sanity/fetch.ts`: Função otimizada para fetch com ISR
- `app/layout.tsx`: Layout global com fontes Geist

### ISR e Roteamento

- **generateStaticParams**: Gera páginas estáticas baseadas nos tipos disponíveis
- **generateMetadata**: SEO dinâmico baseado em configurações do Sanity
- **Roteamento Dinâmico**: Suporte a slugs personalizados com catch-all routes
- **Revalidação**: Configurável por tipo de conteúdo através do `sanityFetch`

## 🎨 Customização

### Adicionar Novo Tipo de Página

1. **Criar Schema**: Adicione um novo arquivo em `sanity/schema/pages/`
2. **Registrar Schema**: Inclua no array `AvailablePages` em `sanity/schema/pages/index.studio.ts`
3. **Criar Componente**: Adicione componente correspondente em `components/pages/`
4. **Definir Query**: Crie query GROQ em `lib/sanity/queries/pages/`
5. **Criar Tipos**: Defina interfaces TypeScript em `lib/sanity/types/pages/`
6. **Registrar Rota**: Adicione ao `PageTypeMap` em `lib/routing/pageTypes.ts`

### Personalizar SEO

O SEO é configurado através do objeto `pageSettings` em cada tipo de página:

- **Título**: Título da página e SEO
- **Descrição**: Meta description
- **Slug**: URL personalizada
- **Configurações adicionais**: Extensível conforme necessário

### Modificar Estilos

O projeto usa **Tailwind CSS v4** com:

- Fontes Geist Sans e Geist Mono
- Configuração em `postcss.config.mjs`
- Classes utilitárias modernas
- Suporte a CSS customizado em `app/globals.css`

## 📁 Estrutura do Projeto

```
├── app/
│   ├── [[...slug]]/           # Rota catch-all para todas as páginas
│   │   └── page.tsx           # Componente principal de roteamento
│   ├── studio/
│   │   └── [[...index]]/      # Studio Sanity incorporado
│   │       └── page.tsx
│   ├── layout.tsx             # Layout global
│   ├── globals.css            # Estilos globais Tailwind
│   └── favicon.ico
├── components/
│   └── pages/                 # Componentes específicos por tipo de página
│       ├── PageHome.tsx
│       └── PageAboutUs.tsx
├── lib/
│   ├── routing/
│   │   └── pageTypes.ts       # Mapeamento de tipos de página
│   ├── statsig/               # Sistema de A/B Testing
│   │   ├── edge.ts            # Funções Edge-compatible para Statsig
│   │   ├── resolvePageVariants.ts
│   │   └── server.ts          # Funções server-side do Statsig
│   └── sanity/
│       ├── client.ts          # Cliente Sanity
│       ├── fetch.ts           # Função sanityFetch otimizada
│       ├── queries/           # Queries GROQ organizadas
│       │   ├── fragments/     # Fragmentos reutilizáveis
│       │   └── pages/         # Queries específicas por página
│       └── types/             # TypeScript interfaces
│           ├── config/        # Tipos de configuração
│           └── pages/         # Tipos específicos por página
├── public/                    # Assets estáticos
├── sanity/
│   ├── lib/
│   │   ├── isUniqueAcrossAllPages.ts  # Validadores
│   │   └── sanityEdgeFetch.ts         # Fetch otimizado para Edge Runtime
│   └── schema/
│       ├── index.ts           # Exportação principal dos schemas
│       ├── documents/         # Schemas de documentos
│       │   └── page.studio.ts
│       ├── objects/           # Schemas de objetos
│       │   ├── abTesting.studio.ts    # Configurações A/B Testing
│       │   ├── pageSettings.studio.ts
│       │   └── seo.studio.ts
│       └── pages/             # Schemas específicos por tipo
│           ├── index.studio.ts
│           ├── homepage.studio.ts
│           └── aboutUs.studio.ts
├── .env.local                 # Variáveis de ambiente
├── middleware.ts              # Middleware para A/B Testing
├── sanity.config.ts           # Configuração do Sanity
├── next.config.ts             # Configuração do Next.js
├── tailwind.config.ts         # Configuração do Tailwind
└── tsconfig.json              # Configuração do TypeScript
```

## 🚀 Deploy

Para deploy em produção:

1. **Build**: Execute `pnpm build` para gerar a versão otimizada
2. **Variáveis**: Configure as mesmas variáveis de ambiente na plataforma de deploy
3. **ISR**: As páginas serão geradas estaticamente com revalidação automática
4. **Webhooks**: Configure webhooks do Sanity para revalidação em tempo real (opcional)

### Plataformas Recomendadas

- **Vercel**: Integração nativa com Next.js e ISR
- **Netlify**: Suporte completo ao App Router
- **Railway**: Deploy simples com variáveis de ambiente

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento com Turbopack (mais rápido)
pnpm dev

# Build para produção
pnpm build

# Iniciar servidor de produção
pnpm start

# Lint do código
pnpm lint

# Executar apenas Sanity Studio
pnpm sanity
```

## 📖 Documentação e Recursos

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Sanity CMS Documentation](https://www.sanity.io/docs)
- [Statsig Documentation](https://docs.statsig.com/) - A/B Testing Platform
- [Tailwind CSS v4](https://tailwindcss.com/docs)
- [Portable Text React](https://github.com/portabletext/react-portabletext)
- [next-sanity Package](https://github.com/sanity-io/next-sanity)

## 🤝 Contribuição

Para contribuir com melhorias:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas alterações (`git commit -am 'Add nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

---

**Template criado com Next.js 15 + Sanity CMS + TypeScript + Tailwind CSS v4** 🚀
