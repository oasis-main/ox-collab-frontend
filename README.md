# ox-collab-frontend

React + TypeScript + [Mantine](https://mantine.dev/) + [Plotly](https://plotly.com/javascript/) frontend for [ox-collab-api](https://github.com/oasis-main/ox-collab-api).

Sibling forks served by the same UI:
- [ox-llm-data-collab](https://github.com/oasis-main/ox-llm-data-collab) — argilla labeling
- [ox-ml-data-collab](https://github.com/oasis-main/ox-ml-data-collab) — ydata-style profiling

## Features

- **Records browser** — filter by source, vote, comment count
- **Threaded comments** — markdown body, @-mentions, infinite reply depth
- **Voting** — upvote/downvote/neutral, score aggregated per record
- **Embedding viewer** — 1D / 2D / 3D PCA projections with hover previews; **4D** = 3D scatter + scrubbable time slider with play/pause for watching the manifold evolve

## Run

```bash
# Local dev
npm install
npm run dev   # http://localhost:5173, proxies /api to ox-collab-api

# Docker (production-ish nginx build)
docker build -t ox-collab-frontend .
docker run -p 8002:80 ox-collab-frontend
```

By default the dev server proxies `/api` to `http://localhost:8001`. Override with `VITE_API_URL=http://other:port npm run dev`.

## Stack rationale

| Choice | Why |
|---|---|
| Vite | Fast dev server; SPA-only output is what we want for LAN-deployed dashboards. No SSR overhead. |
| Mantine | Largest built-in component library in 2026 — `<AppShell>`, `<SegmentedControl>`, `<Drawer>`, `<Notifications>`, etc. saved us from writing them. |
| TanStack Query | Cache invalidation around mutations is the painful part of any voting/comments UI. React Query handles it cleanly. |
| Plotly + react-plotly.js | Only library with mature 3D scatter + animation frames + slider out of the box. The 4D viewer is a few hundred lines, not weeks. |
| react-markdown | Comment bodies render as markdown. |

## License

Apache-2.0.
