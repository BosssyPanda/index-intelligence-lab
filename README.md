# Index Intelligence Lab

V1 local research platform for Index Intelligence Lab.

This project is educational market-structure research. It is not investment
advice and does not provide price predictions or recommendation-style guidance.

## Local Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```

## V1 Limitations

- No live market data.
- Local SQLite/Prisma data is used for methodology records, source metadata,
  proxy holdings snapshots, and admin status checks.
- Admin routes use basic local V1 protection with server-only environment
  secrets and a signed HTTP-only cookie. Add stronger production auth before any
  public multi-user deployment.
- ETF holdings imports are proxy snapshots only, not official licensed index
  constituent data.
- Models are educational scenario tools, not investment advice or price
  predictions.
