# ts-drills

Daily TypeScript live-coding drills — a 7-day bootcamp I'm running to build
interview syntax muscle. Learning in public.

**Format:** the test suite *is* the spec. Each day I fill the stubs in
`drills/dayN/exercises.ts` until two gates are green:

```bash
pnpm install
pnpm test day4      # gate 1: behavior (vitest, watch mode)
pnpm typecheck      # gate 2: types (tsc --noEmit, strict)
```

Every exercise uses data shapes from my real projects
([FlipSide](https://github.com/phakor1236/flipside) — an on-chain 1v1 price
duel, and [EventScope](https://github.com/phakor1236/eventscope) — a chain
event indexer), so each drill mirrors production code I actually wrote.

| Day | Topic | Status |
|-----|-------|--------|
| 1 | Arrays & strings (map/filter/reduce, spread, destructuring) | ✅ |
| 2 | Types (interface vs type, unions, narrowing, generics) | ✅ |
| 3 | Async (await, try/catch, Promise.all vs sequential, retry) | ✅ |
| 4 | Map / Set / bigint / dates (incl. hand-rolled formatEther) | ✅ |
| 5 | React hooks | — |
| 6 | Timed simulation (30 min per problem) | — |
| 7 | Final assessment (live coding + English Q&A) | — |

Each exercise file ends with commented-out hints — the rule is 15 minutes of
being stuck before opening one.
