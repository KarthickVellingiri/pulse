# Pulse

Pulse is a modern minimalist dashboard for analyzing account statements.

## Features

- Upload `.xls` or `.xlsx` statements
- Parse and analyze the file locally in the browser
- Categorize transactions using keyword rules
- View KPI cards, charts, FI summary, categorized transactions, and unknown transactions
- Download CSV reports for categorized transactions, unknown transactions, and summary
- Vercel-ready static/client-side architecture

## Local development

After renaming this folder to `pulse`, run:

```bash
cd pulse
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm run start
```

## Deployment

Pulse is ready to deploy on Vercel. The statement analysis runs client-side, so no backend is required for the current version.

## Analyzer logic

Core analysis files live in:

```text
src/lib/analyzer/
```

Update category mappings in:

```text
src/lib/analyzer/categoryRules.ts
```

## Privacy

Uploaded statements are processed in the browser. Pulse does not upload the Excel file to a server.
