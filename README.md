# LedgerFlow

A small mobile-first invoicing & billing UI I put together to practice
clean React component structure and hand-rolled CSS (no UI kit).

Three screens, wired with plain `useState` navigation:

- **Invoices** — outstanding balance card, status filter chips, and a list of
  recent invoices. Tapping a chip filters the list; tapping a row opens it.
- **Invoice detail** — line items with the total computed from the items,
  pay/reminder actions, and an activity timeline.
- **Revenue** — KPI grid, a monthly-collected bar chart, and top clients.

## Stack

- React 19 + TypeScript, built with Vite
- Hand-written CSS in `src/theme.css` (emerald brand on a light background)
- Vitest + Testing Library for tests

## Getting started

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build
npm test         # run the test suite
```

## Layout

```
src/
  App.tsx            # phone shell + tab navigation
  theme.css          # all styles
  components/        # StatusBar, TabBar, InvoiceRow, StatusPill
  screens/           # Invoices, InvoiceDetail, Revenue, Placeholder
  data/              # mock invoices + total helpers
  test/              # vitest specs
```

Data is mocked in `src/data/mock.ts` — there's no backend.
