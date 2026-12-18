# Graph Report - src  (2026-12-18)

## Corpus Check
- 7 files · ~1,161 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 94 nodes · 198 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- geometry.ts
- createView3d
- build
- main.ts
- drawBoard
- $
- tap
- draw
- mark
- world

## God Nodes (most connected - your core abstractions)
1. `createView3d()` - 20 edges
2. `build()` - 15 edges
3. `traces()` - 14 edges
4. `tap()` - 10 edges
5. `drawBoard()` - 9 edges
6. `$` - 8 edges
7. `f()` - 8 edges
8. `say()` - 8 edges
9. `draw()` - 7 edges
10. `example()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `pos()` --calls--> `project()`  [EXTRACTED]
  src/main.ts → src/board2d.ts
- `drawBoard()` --calls--> `traces()`  [EXTRACTED]
  src/board2d.ts → src/geometry.ts
- `draw()` --calls--> `drawBoard()`  [EXTRACTED]
  src/main.ts → src/board2d.ts
- `menu()` --calls--> `$`  [EXTRACTED]
  src/main.ts → src/dom.ts
- `say()` --calls--> `$`  [EXTRACTED]
  src/main.ts → src/dom.ts

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "geometry.ts"
Cohesion: 0.18
Nodes (13): dist(), f(), normal(), shapeInfo(), TraceLine, TracePoint, traces(), say() (+5 more)

### Community 1 - "createView3d"
Cohesion: 0.24
Nodes (14): createView3d(), b3text(), back2d(), close3d(), finish(), frame(), home(), kick() (+6 more)

### Community 2 - "build"
Cohesion: 0.32
Nodes (12): build(), ball(), bar(), c(), face(), fp(), hp(), label() (+4 more)

### Community 3 - "main.ts"
Cohesion: 0.18
Nodes (7): APP, cv, g, hist, info, ptr, view3d

### Community 4 - "drawBoard"
Cohesion: 0.29
Nodes (3): drawBoard(), pos(), project()

### Community 5 - "$"
Cohesion: 0.38
Nodes (5): $, still, fold(), tick(), sync()

### Community 6 - "tap"
Cohesion: 0.38
Nodes (7): at(), end(), hit(), pos(), store(), tap(), save()

### Community 7 - "draw"
Cohesion: 0.33
Nodes (6): draw(), example(), fit(), menu(), reset(), size()

### Community 8 - "mark"
Cohesion: 0.67
Nodes (4): same(), close(), mark(), use()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createView3d()` connect `createView3d` to `geometry.ts`, `build`, `main.ts`, `$`?**
  _High betweenness centrality (0.331) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `createView3d()` (e.g. with `back2d()` and `toggle3d()`) actually correct?**
  _`createView3d()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Why does `build()` connect `build` to `geometry.ts`, `createView3d`?**
  _High betweenness centrality (0.237) - this node is a cross-community bridge._
- **Why does `traces()` connect `geometry.ts` to `createView3d`, `build`, `main.ts`, `drawBoard`, `$`, `draw`?**
  _High betweenness centrality (0.221) - this node is a cross-community bridge._