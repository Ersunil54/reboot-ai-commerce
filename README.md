# Casa Living × Reboot AI Commerce — Step 1

This is the first conversion of your supplied `casa-living-demo.html` into a Next.js App Router project.

## What is included

- Preserved the original sage/cream visual language and layout.
- Merchant navigation: Getting started, Shopify connection, Dashboard, AI configuration, Product catalogue, Analytics.
- Shopper navigation: Design assistant, Product discovery, Compare furniture, Product details, Cart & checkout.
- Demo interactions and sample products retained.
- React state replaces direct DOM manipulation and inline JavaScript handlers.
- Responsive layout for mobile and desktop.

## Important current limitations

This is **Step 1: frontend conversion only**. The four products, Shopify connection, assistant responses, cart and analytics are still demo/local-session behaviour. It does not connect to a real Shopify store, database, LLM or payment checkout. Do not use it as a production commerce integration yet.

## Requirements

- Node.js 20.9 or later
- npm
- VS Code (recommended)

## Run on Windows

1. Extract the ZIP.
2. Open the `reboot-ai-commerce` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open `http://localhost:3000`.

## Next development steps

1. Add PostgreSQL + Prisma schema for merchants, stores, products, variants, sessions, messages and analytics events.
2. Add secure merchant authentication and tenant isolation.
3. Register a Shopify app and implement OAuth, webhooks and catalogue sync.
4. Add a server-side AI adapter (Ollama locally; optional hosted model later).
5. Implement deterministic product search and validated Shopify cart actions.
6. Add a persistent storefront widget through a Shopify Theme App Extension.

## Environment variables

See `.env.example`. No secrets are required for this first local demo.
