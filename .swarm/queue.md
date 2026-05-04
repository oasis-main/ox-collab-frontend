# ox-collab-frontend — Queue

Item IDs: `OCF-<3-digit-number>` — sequential, never reused.

---

## Active

(no active items)

---

## Pending

- [ ] [OCF-002] [OPEN] Run npm install and verify the dev server boots
      priority: high | project: infra
      notes: cd ox-collab-frontend && npm install && npm run dev
             Confirm http://localhost:5173 renders the AppShell with empty Records page.
             Need ox-collab-api running on :8001 for full functionality.

- [ ] [OCF-003] [OPEN] Wire login / register UI behind the auth toggle
      priority: high | project: features
      depends: OCF-002
      notes: Read /health.auth_required at app load. If true, show a login modal before rendering AppShell.
             Persist token in localStorage. Add a logout button in the header.

- [ ] [OCF-004] [OPEN] Activity feed page
      priority: medium | project: features
      depends: OCA-007
      notes: New page /activity showing votes + comments + mentions feed.
             Highlight @-mentions for the current user. Mark-as-seen on hover.

- [ ] [OCF-005] [OPEN] Live updates over WebSocket
      priority: low | project: features
      depends: OCA-008
      notes: Subscribe to record-detail and embedding pages. New comment toast notifications.
             Optimistic UI for own votes/comments.

- [ ] [OCF-006] [OPEN] Adapter-aware record cards
      priority: medium | project: features
      notes: Custom RecordCard renderers per source. argilla records show inline label predictions;
             profiling records show severity icons and column-name pills.

- [ ] [OCF-007] [OPEN] Embedding viewer: lasso-select + batch operations
      priority: medium | project: features
      notes: Re-enable plotly's lasso2d/select2d (currently removed from modebar).
             Selected set → Drawer with batch vote / batch tag / batch comment.

- [ ] [OCF-008] [OPEN] Embedding viewer: cluster coloring
      priority: low | project: features
      notes: Currently colored by source. Add k-means / HDBSCAN cluster-id coloring as an alternative.
             Slider for k. Show silhouette score next to the slider.

- [ ] [OCF-009] [OPEN] Markdown rendering: code highlighting + math
      priority: low | project: features
      notes: react-markdown plugins: rehype-highlight (syntax), remark-math + rehype-katex (LaTeX).
             Useful for technical record bodies and discussions.

- [ ] [OCF-010] [OPEN] Storybook for components
      priority: low | project: quality
      notes: Storybook 8 with mock API. RecordCard, VoteButtons, CommentThread, EmbeddingViewer (mock points).

- [ ] [OCF-011] [OPEN] E2E tests with Playwright
      priority: medium | project: quality
      depends: OCF-002
      notes: Vote, comment, reply, embedding click → record detail. Run against full docker-compose stack.

- [ ] [OCF-012] [OPEN] Custom branding pass: logo, color, footer
      priority: low | project: branding
      notes: Replace placeholder Title with oasis-data logo; tweak Mantine theme primaryColor;
             add footer attribution preserving upstream NOTICE references.

---

## Done

- [x] [OCF-001] [DONE · 2026-05-04] Initial scaffold (Vite + React + TS + Mantine + Plotly + .swarm)
      project: infra
      notes: AppShell with Records / Embedding map nav, RecordCard + VoteButtons + threaded CommentThread,
             1D/2D/3D/4D EmbeddingViewer with scrubbable time slider, TanStack Query for caching,
             Dockerfile multi-stage build → nginx with /api reverse-proxy.
