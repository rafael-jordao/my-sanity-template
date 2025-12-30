# My Sanity Template

Next.js 15 template with integrated Sanity CMS, using ISR (Incremental Static Regeneration) for dynamic page generation based on page types.

## 🚀 Features

- **Next.js 15** with App Router and React 19
- **Sanity CMS** integrated with Studio
- **ISR** for optimized performance
- **TypeScript** fully configured
- **Tailwind CSS v4** for styling
- **Typed Page System**:
  - Homepage
  - About Us page
  - Extensible system for new types
- **Integrated A/B Testing** with Statsig
- **SEO** dynamically configured per page
- **Sanity Studio** accessible at `/studio`
- **Portable Text** for rich content

## 📋 Prerequisites

- Node.js 20+
- pnpm (recommended)
- **Statsig Account** (for A/B Testing)

## 🧪 A/B Testing System

The template includes a complete A/B Testing system integrated with [Statsig](https://www.statsig.com), allowing you to test different page versions without performance impact.

### ⚙️ How It Works

The system uses:

1. **Edge Middleware**: Intercepts requests and chooses the correct variant
2. **Sanity CMS**: Manages different page versions
3. **Statsig**: Controls which version to show to each user
4. **Identification Cookie**: Maintains consistency between sessions

### 🔧 A/B Testing Configuration

#### 1. Configure Statsig

Add environment variables to `.env.local`:

```env
# Statsig Configuration
STATSIG_SERVER_SECRET=your_statsig_server_secret_key
# OR
STATSIG_SERVER_API_KEY=your_statsig_server_api_key
```

#### 2. Create an Experiment in Statsig

1. Access the [Statsig console](https://console.statsig.com)
2. Create a new **Experiment**
3. Configure variants with a `template` parameter:
   - **Control Group**: `template: "original"`
   - **Test Group**: `template: "variant_b"`
4. Note the **Experiment Key** (e.g., `homepage_experiment`)

#### 3. Configure Pages in Sanity

In the Sanity Studio (`/studio`):

1. **Create the main page** (e.g., Homepage):

   - Title: "Homepage - Original"
   - Slug: `/home-original` (internal slug)
   - **Enable A/B Test**: ✅
   - **Shared Slug**: `/` (public URL that users access)
   - **Experiment Key**: `homepage_experiment`
   - **Variant Key**: `original`

2. **Create the variant page** (e.g., Homepage B):
   - Title: "Homepage - Variant B"
   - Slug: `/home-variant-b` (internal slug)
   - **Enable A/B Test**: ✅
   - **Shared Slug**: `/` (same as main page)
   - **Experiment Key**: `homepage_experiment` (same as main)
   - **Variant Key**: `variant_b`

### 🎯 A/B Testing Fields

Each page participating in an A/B test has the following fields:

| Field               | Description                    | Example                   |
| ------------------- | ------------------------------ | ------------------------- |
| **Enable A/B Test** | Enables this page for testing  | `true`                    |
| **Shared Slug**     | Public URL that users access   | `/`, `/about`, `/contact` |
| **Experiment Key**  | Experiment key in Statsig      | `homepage_experiment`     |
| **Variant Key**     | Specific variant for this page | `original`, `variant_b`   |

### 🔄 Flow of Operation

1. **User accesses** a public URL (e.g., `/`)
2. **Middleware** intercepts the request
3. **Queries Sanity** for all pages that share this Shared Slug
4. **Consults Statsig** to determine which variant to show
5. **Rewrites** to the internal slug of the chosen page
6. **Page is rendered** normally by Next.js

```mermaid
sequenceDiagram
    participant U as User
    participant M as Middleware
    participant S as Sanity
    participant St as Statsig
    participant N as Next.js

    U->>M: GET /
    M->>S: Fetch pages with sharedSlug="/"
    S->>M: [home-original, home-variant-b]
    M->>St: Which variant for this user?
    St->>M: variant_b
    M->>N: Rewrite to /home-variant-b
    N->>U: Render variant page
```

### 🎮 Practical Example

**Scenario**: Test two versions of the homepage

1. **In Statsig**:

   - Experiment: `homepage_redesign`
   - Variants: `original` (50%) and `new_design` (50%)

2. **In Sanity**:

   **Page A** (Original):

   ```
   Title: Homepage Original
   Slug: /homepage-original
   Shared Slug: /
   Experiment Key: homepage_redesign
   Variant Key: original
   ```

   **Page B** (New):

   ```
   Title: Homepage New
   Slug: /homepage-redesign
   Shared Slug: /
   Experiment Key: homepage_redesign
   Variant Key: new_design
   ```

3. **Result**:
   - 50% of users will see the original version
   - 50% of users will see the new design
   - Both access the same URL: `/`
   - Statsig tracks conversions and metrics

### 🔒 Advanced Features

#### Anonymous Identification Cookies

- Users receive a unique `anon_id`
- Ensures consistent experience between sessions
- HTTP-only, secure cookie with 1-year duration

#### Edge Runtime Compatible

- **sanityEdgeFetch**: Optimized version for Edge Runtime
- Works with Next.js Middleware
- Intelligent caching per region (10 minutes default)

#### Intelligent Fallback

- If Statsig doesn't respond → uses first page
- If only one page exists → skips A/B test
- If invalid configuration → uses safe fallback

### 🚫 Limitations

- **Edge Runtime**: Middleware runs on Edge, not Node.js
- **Client-side**: Variant choice happens on the server
- **Revalidation**: 10-minute cache for Sanity queries on Edge

### 📊 Monitoring

To monitor your A/B tests:

1. **Statsig Console**: View real-time metrics
2. **Next.js Logs**: Track variant choices
3. **Network Tab**: Check rewrites in DevTools Network tab

```bash
# Logs in terminal during development
[middleware] AB-test docs for / [...]
[middleware] chosen variant for / → slug = /home-variant-b variantKey = new_design
```

## 🛠️ sanityFetch Function

The `sanityFetch` function is a clean and typed abstraction for fetching Sanity data with native Next.js ISR support.

### Features

- **Generic TypeScript**: Support for custom return types
- **Native ISR**: Uses Next.js 15's `next` system for cache and revalidation
- **Server-Only**: Runs only on server for security
- **Error Handling**: Robust error handling with detailed logs
- **CDN Disabled**: Configured for optimized ISR

### Function Interface

```typescript
type SanityFetchOptions = {
  query: string; // GROQ query
  params?: QueryParams; // Query parameters
  revalidate?: number | false; // Revalidation time (default: 60s)
  tags?: string[]; // Tags for Next.js cache
};

// Generic usage with typing
await sanityFetch<ReturnType>(options);
```

### Usage Examples

```typescript
// Basic fetch with default revalidation (60s)
const data = await sanityFetch<IHomepage>({
  query: homepageQuery,
  params: { id: 'homepage' },
});

// Static cache (no revalidation)
const staticData = await sanityFetch({
  query: '*[_type == "settings"][0]',
  revalidate: false,
});

// With tags for selective invalidation
const pageData = await sanityFetch({
  query: pageQuery,
  params: { slug },
  revalidate: 3600, // 1 hour
  tags: ['pages', `page-${slug}`],
});

// Fast revalidation for dynamic data
const liveData = await sanityFetch({
  query: '*[_type == "news"] | order(_createdAt desc)',
  revalidate: 60, // 1 minute
  tags: ['news'],
});
```

## 🛠️ create-schema.sh Script

The project includes an automated script to generate schemas, TypeScript interfaces, and GROQ queries consistently.

### How to Use

```bash
# Make script executable (only once)
chmod +x create-schema.sh

# Create an object (for reuse)
./create-schema.sh --type object --name testimonial

# Create a document (standalone entity)
./create-schema.sh --type document --name blogPost

# Create a page (typed page)
./create-schema.sh --type page --name contactPage
```

### What the Script Does

**For each type, automatically creates:**

1. **Sanity Schema**: `.studio.ts` file in the appropriate folder
2. **TypeScript Interface**: `I[Name].ts` file with appropriate types
3. **GROQ Query**: Fragment or complete query depending on type

### Available Types

| Type       | Where it creates           | Example              | Usage                |
| ---------- | -------------------------- | -------------------- | -------------------- |
| `object`   | `sanity/schema/objects/`   | `button`, `seo`      | Reusable components  |
| `document` | `sanity/schema/documents/` | `blogPost`, `author` | Independent entities |
| `page`     | `sanity/schema/pages/`     | `contact`, `about`   | Website pages        |

### Generated Structure

```bash
# For: ./create-schema.sh --type document --name product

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

### Manual Steps After Execution

The script displays instructions for necessary manual steps:

- **Objects/Documents**: Add to `sanity/schema/index.ts`
- **Pages**: Add to `sanity/schema/pages/index.studio.ts` and `lib/routing/pageTypes.ts`
- **Pages**: Create component in `components/pages/Page[Name].tsx`

## 🛠️ Installation

1. Clone the project
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Configure environment variables in `.env.local`:

   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
   NEXT_PUBLIC_SANITY_DATASET=production
   NEXT_PUBLIC_SANITY_API_VERSION=2023-08-01
   SANITY_API_READ_TOKEN=your_read_token_here

   # For A/B Testing (optional)
   STATSIG_SERVER_SECRET=your_statsig_server_secret_key
   ```

## 🚦 How to Use

### Development

```bash
# Next.js development server with Turbopack
pnpm dev

# Or run only Sanity Studio
pnpm sanity
```

The project will be available at:

- **Site**: `http://localhost:3000`
- **Sanity Studio**: `http://localhost:3000/studio`

### Create a New Page

1. Access `/studio`
2. Choose the type of page you want to create:
   - **Homepage**: For home page
   - **About Us**: For about page
3. Fill in the required fields:
   - Page title
   - Slug (auto-generated, but editable)
     - For homepage: leave empty or use `/`
     - For other pages: use desired path (e.g., `/about`, `/contact`)
   - SEO settings (optional)
   - Page type-specific content
4. Publish the page
5. Your page will be available at the configured slug path

## 🏗️ Architecture

### Architecture

The project uses a typed and modular system for different page types:

- **Available Types**: Configured in `lib/routing/pageTypes.ts`
- **Sanity Schemas**: Located in `sanity/schema/pages/`
- **Components**: Located in `components/pages/`
- **Queries**: Organized in `lib/sanity/queries/`
- **TypeScript Types**: Defined in `lib/sanity/types/`

### A/B Testing Architecture

The A/B Testing system uses a serverless Edge-compatible architecture:

- **middleware.ts**: Intercepts requests and resolves variants
- **sanityEdgeFetch**: Function optimized for Edge Runtime
- **lib/statsig/edge.ts**: Edge-safe Statsig integrations
- **Page Settings**: A/B test configurations per page in Sanity

### Sanity Schemas

- **Homepage**: Specific schema for home page (`homepage.studio.ts`)
- **About Us**: Schema for about page (`aboutUs.studio.ts`)
- **Page Settings**: Common configurations (title, slug, SEO)
- **SEO Object**: Meta tags and Open Graph configurations
- **Fragments**: Reusable queries for common configurations

### Next.js Components

- `app/[[...slug]]/page.tsx`: Catch-all route that manages all pages
- `components/pages/`: Specific components for each page type
- `app/studio/[[...index]]/page.tsx`: Embedded Sanity Studio
- `lib/sanity/fetch.ts`: Optimized function for fetch with ISR
- `app/layout.tsx`: Global layout with Geist fonts

### ISR and Routing

- **generateStaticParams**: Generates static pages based on available types
- **generateMetadata**: Dynamic SEO based on Sanity configurations
- **Dynamic Routing**: Support for custom slugs with catch-all routes
- **Revalidation**: Configurable per content type through `sanityFetch`

## 🎨 Customization

### Add New Page Type

1. **Create Schema**: Add a new file in `sanity/schema/pages/`
2. **Register Schema**: Include in `AvailablePages` array in `sanity/schema/pages/index.studio.ts`
3. **Create Component**: Add corresponding component in `components/pages/`
4. **Define Query**: Create GROQ query in `lib/sanity/queries/pages/`
5. **Create Types**: Define TypeScript interfaces in `lib/sanity/types/pages/`
6. **Register Route**: Add to `PageTypeMap` in `lib/routing/pageTypes.ts`

### Customize SEO

SEO is configured through the `pageSettings` object in each page type:

- **Title**: Page title and SEO
- **Description**: Meta description
- **Slug**: Custom URL
- **Additional settings**: Extensible as needed

### Modify Styles

The project uses **Tailwind CSS v4** with:

- Geist Sans and Geist Mono fonts
- Configuration in `postcss.config.mjs`
- Modern utility classes
- Custom CSS support in `app/globals.css`

## 📁 Project Structure

```
├── app/
│   ├── [[...slug]]/           # Catch-all route for all pages
│   │   └── page.tsx           # Main routing component
│   ├── studio/
│   │   └── [[...index]]/      # Embedded Sanity Studio
│   │       └── page.tsx
│   ├── layout.tsx             # Global layout
│   ├── globals.css            # Global Tailwind styles
│   └── favicon.ico
├── components/
│   └── pages/                 # Specific components per page type
│       ├── PageHome.tsx
│       └── PageAboutUs.tsx
├── lib/
│   ├── routing/
│   │   └── pageTypes.ts       # Page type mapping
│   ├── statsig/               # A/B Testing system
│   │   ├── edge.ts            # Edge-compatible functions for Statsig
│   │   ├── resolvePageVariants.ts
│   │   └── server.ts          # Server-side Statsig functions
│   └── sanity/
│       ├── client.ts          # Sanity client
│       ├── fetch.ts           # Optimized sanityFetch function
│       ├── queries/           # Organized GROQ queries
│       │   ├── fragments/     # Reusable fragments
│       │   └── pages/         # Page-specific queries
│       └── types/             # TypeScript interfaces
│           ├── config/        # Configuration types
│           └── pages/         # Page-specific types
├── public/                    # Static assets
├── sanity/
│   ├── lib/
│   │   ├── isUniqueAcrossAllPages.ts  # Validators
│   │   └── sanityEdgeFetch.ts         # Edge Runtime optimized fetch
│   └── schema/
│       ├── index.ts           # Main schema export
│       ├── documents/         # Document schemas
│       │   └── page.studio.ts
│       ├── objects/           # Object schemas
│       │   ├── abTesting.studio.ts    # A/B Testing configurations
│       │   ├── pageSettings.studio.ts
│       │   └── seo.studio.ts
│       └── pages/             # Type-specific schemas
│           ├── index.studio.ts
│           ├── homepage.studio.ts
│           └── aboutUs.studio.ts
├── .env.local                 # Environment variables
├── middleware.ts              # A/B Testing middleware
├── sanity.config.ts           # Sanity configuration
├── next.config.ts             # Next.js configuration
├── tailwind.config.ts         # Tailwind configuration
└── tsconfig.json              # TypeScript configuration
```

## 🚀 Deployment

For production deployment:

1. **Build**: Run `pnpm build` to generate the optimized version
2. **Variables**: Configure the same environment variables on the deploy platform
3. **ISR**: Pages will be statically generated with automatic revalidation
4. **Webhooks**: Configure Sanity webhooks for real-time revalidation (optional)

### Recommended Platforms

- **Vercel**: Native integration with Next.js and ISR
- **Netlify**: Full App Router support
- **Railway**: Simple deploy with environment variables

## 🔧 Available Scripts

```bash
# Development with Turbopack (faster)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Code linting
pnpm lint

# Run only Sanity Studio
pnpm sanity
```

## 📖 Documentation and Resources

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Sanity CMS Documentation](https://www.sanity.io/docs)
- [Statsig Documentation](https://docs.statsig.com/) - A/B Testing Platform
- [Tailwind CSS v4](https://tailwindcss.com/docs)
- [Portable Text React](https://github.com/portabletext/react-portabletext)
- [next-sanity Package](https://github.com/sanity-io/next-sanity)

## 🤝 Contributing

To contribute improvements:

1. Fork the project
2. Create a branch for your feature (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

---

**Template created with Next.js 15 + Sanity CMS + TypeScript + Tailwind CSS v4** 🚀
