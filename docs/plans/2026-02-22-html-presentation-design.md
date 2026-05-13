# HTML Slide Presentation Design Doc

**Date:** 2026-02-22
**Status:** Approved

---

## Goal

Create a single-file HTML slide deck presentation based on `video/assets/whitepaper-d-agentic-workflow.md`, with custom SVG diagrams, animated builds, Lingaro purple branding, and keyboard navigation.

---

## Output File

`video/assets/whitepaper-presentation.html`

---

## Source Material

- `video/assets/whitepaper-d-agentic-workflow.md` — content, narrative, metrics, diagrams
- `video/assets/d4i-battle-card.html` — Lingaro color palette and design tokens reference

---

## Format

- **Type:** Click-through slide deck, fullscreen
- **Navigation:** Arrow keys (←/→), on-screen prev/next buttons, slide counter
- **Animation:** Animated builds — content fades/slides in progressively per slide; SVG diagrams animate node-by-node
- **Self-contained:** Single HTML file, no external dependencies (no CDN, no fonts loaded from web — use system fonts stack)

---

## Color Palette (from battle card)

```css
--purple-dark:   #6B2D8B;
--purple-accent: #9B59B6;
--purple-light:  #E8D5F0;
--purple-mid:    #D4A8E8;
--white:         #FFFFFF;
--off-white:     #FAFAFA;
--text-dark:     #1A1A2E;
--text-mid:      #3D3D5C;
--text-light:    #6B6B8A;
--border:        #DDD5E8;
```

Slide backgrounds: deep purple gradient (`linear-gradient(135deg, #6B2D8B 0%, #4A1D6A 55%, #3A1255 100%)`) for hero/dark slides; white/off-white for content slides.

---

## Typography

System font stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif`

- Slide title: 2.8rem, bold, white (on dark slides) or `--purple-dark` (on light slides)
- Body: 1.1rem, `--text-dark` / white
- Stats: 3.5rem, bold, `--purple-dark` or white
- Phase labels: 0.85rem, uppercase, letter-spacing

---

## Slide Structure (10 slides)

### Slide 01 — Title
- **Background:** Dark purple gradient
- **Content:**
  - Lingaro logo text ("LINGARO") top-left, small
  - Centered: "Agentic Analytics Development" (large, white)
  - Subtitle: "How LingAIrian and D4I Deliver 4x Value, 4x Speed"
  - Tag: "A Whitepaper by Lingaro Group | February 2026"
  - Subtle animated SVG background: slow-moving node graph / particle dots (decorative only)
- **Animation:** Title fades in, subtitle slides up

### Slide 02 — The Problem
- **Background:** White
- **Content:**
  - Section label: "THE PROBLEM"
  - Headline: "Knowledge That Never Compounds"
  - 3 pain-point cards (build one by one on arrow/space):
    1. "Knowledge locked in heads" — icon + short explanation
    2. "Every project starts from zero" — icon + short explanation
    3. "Real cost: time, budget, patience" — icon + short explanation
  - Closing bold line: "The bottleneck isn't engineering effort — it's knowledge retrieval."
- **Animation:** Cards animate in sequentially (slide up + fade)

### Slide 03 — The System
- **Background:** White with purple left accent bar
- **Content:**
  - Section label: "THE SYSTEM"
  - Headline: "LingAIrian + D4I + Client Data"
  - Custom SVG architecture diagram (3-column):
    - Left column: D4I assets (6 nodes: Source Catalog, Use Case Glossary, CDMs, STTMs, Pipeline Templates, Viz Templates)
    - Center column: LingAIrian (6 agent nodes: Requirements, Architecture, Code Gen, Testing, Deployment, Maintenance)
    - Right column: Deliverables (6 output nodes)
    - Connecting arrows: D4I → LingAIrian → Outputs, Client → LingAIrian
  - Brief caption: "D4I tells LingAIrian *how*. Client data tells it *what*."
- **Animation:** Left column nodes appear → Client column appears → Center agents appear → Arrows draw in → Right outputs appear

### Slide 04 — SDLC Overview (Interactive)
- **Background:** Dark purple gradient
- **Content:**
  - Section label: "THE WORKFLOW"
  - Headline: "Six Phases, Six Agents"
  - SVG: 6 hexagons in horizontal flow, connected by arrows
    - Each hexagon: phase number + phase name (Requirements / Design / Implementation / Testing / Deployment / Maintenance)
  - Below hexagons: expandable detail panel — initially hidden
    - Click any hexagon → detail panel slides up showing:
      - D4I Input (purple pill)
      - Client Input (teal/grey pill)
      - Agent (center badge)
      - Output Artifact (green pill)
    - Clicking another hexagon switches the detail panel content
  - Keyboard note: "← → to navigate slides · Click phase to explore"
- **Animation:** Hexagons appear left-to-right; arrows draw between them; detail panel slides up on click

### Slide 05 — Phase 1 + 2
- **Background:** White
- **Content:**
  - Two-column layout:
    - **Left — Requirements:**
      - Phase 1 badge
      - D4I: KPI Catalog + Business Glossary
      - Client: Stakeholder Briefs
      - Output: User Stories & KPI Specs
      - Key stat: "Week of workshops → a morning"
    - **Right — Design:**
      - Phase 2 badge
      - D4I: CDMs + STTMs
      - Client: Source Schemas
      - Output: Data Model & Architecture
      - Key stat: "3-4 weeks → under 1 week"
- **Animation:** Left column fades in, then right column fades in

### Slide 06 — Phase 3 + 4
- **Background:** White
- **Content:** Same two-column layout:
  - **Left — Implementation:**
    - D4I: Pipeline Templates (Bronze/Silver/Gold)
    - Client: Source Tables
    - Output: PySpark Pipelines
    - Key stat: "Months → weeks"
  - **Right — Testing:**
    - D4I: Validation Rules & Known Edge Cases
    - Client: Actual Data
    - Output: Test Suite & Quality Checks
    - Key stat: "Dedicated QA sprint → byproduct"

### Slide 07 — Phase 5 + 6
- **Background:** White
- **Content:** Same two-column layout:
  - **Left — Deployment:**
    - D4I: Reference Architectures (MS Fabric / Databricks)
    - Client: Target Environment
    - Output: IaC Configs & Deployment Plan
    - Key stat: "2-3 weeks → days"
  - **Right — Maintenance:**
    - D4I: Known Operational Patterns
    - Client: Operational Metrics
    - Output: Anomaly Alerts & Optimizations
    - Note: "Confirmed resolutions feed back into D4I"

### Slide 08 — The Flywheel
- **Background:** Dark purple gradient
- **Content:**
  - Section label: "THE FLYWHEEL"
  - Headline: "Knowledge That Compounds"
  - SVG circular flywheel diagram (4 nodes in a cycle):
    - "New Project Begins" → "LingAIrian Draws on D4I" → "Faster Delivery · Higher Quality" → "Project Insights Feed Back to D4I" → "D4I Expands & Refines" → back to start
  - Caption: "Every engagement enriches D4I. The advantage compounds."
- **Animation:** Nodes appear one by one; arc arrows draw in sequence forming the cycle

### Slide 09 — Measured Impact
- **Background:** White
- **Content:**
  - Section label: "MEASURED IMPACT"
  - Headline: "This Is Measurable Now — Not Theoretical"
  - 4 animated stat cards (count up on enter):
    - 90% — Consulting / Architecture time reduction
    - 95% — Business Analysis time reduction
    - 75% — Data Engineering time reduction
    - 76% — Total project cost reduction (~$105K → ~$25K)
  - Below stats: capacity bar visual: "Same team → 3× more engagements in the same window"
  - Small footnote: "Based on hypothetical scenario using standard Lingaro blended rates."
- **Animation:** Cards appear left-to-right, numbers count up from 0

### Slide 10 — CTA
- **Background:** Dark purple gradient
- **Content:**
  - Quote (large, centered): "The era of starting from scratch is ending."
  - Sub-copy: "For organizations willing to work with partners who have built the knowledge infrastructure, the advantage is already measurable — and it grows with every project."
  - CTA: "Learn how LingAIrian and D4I can accelerate your next initiative"
  - Link: lingaro.com
  - Lingaro branding bottom-right
- **Animation:** Quote fades in, sub-copy slides up, CTA button pulses gently

---

## SVG Diagrams (3 custom diagrams)

### Diagram 1 — System Architecture (Slide 03)
Hand-crafted SVG, 3-column layout:
- Column nodes: rounded rectangles with icons (emoji or simple geometric)
- Arrows: curved SVG paths with arrowhead markers
- Colors: D4I column in purple tones, Client column in teal/grey, LingAIrian center in dark purple, Outputs in green tones
- Animation: `opacity` + `transform` transitions, staggered with JS class toggling

### Diagram 2 — SDLC Hexagons (Slide 04)
- 6 hexagonal SVG shapes in a row, connected by horizontal arrows
- Each hexagon: phase number (large) + phase name (small, below)
- Active hexagon (on click): highlighted with glow effect, border brightens
- Detail panel: slides up from below, contains 4 pill-shaped tags + agent badge

### Diagram 3 — Flywheel (Slide 08)
- 4 nodes arranged in a large circle (top, right, bottom, left)
- Nodes: rounded rectangles with text
- Connections: curved arc SVG paths (quarter-circles) with animated arrowheads
- Animation: nodes pop in, then arcs draw using `stroke-dashoffset` → `0` transition

---

## Navigation

```
Keyboard: ArrowRight / Space → next slide
          ArrowLeft / Backspace → previous slide
          Escape → reset to slide 1 (optional)

Buttons:  ← (prev) and → (next) bottom-center
Counter:  "3 / 10" bottom-right
```

All slides in DOM simultaneously, only active slide visible (CSS `display: none` / `block` or `opacity` + `pointer-events`).

Active slide class triggers CSS animations via `@keyframes` rules.

---

## Animation Approach

- **Per-slide animations:** Each slide has child elements with `data-step` attributes
- **On slide enter:** JS adds `.slide-active` class, CSS `@keyframes` fire with `animation-delay` staggering
- **On slide exit:** `.slide-active` removed, elements reset to initial state (so re-entering replays animation)
- **SVG node animations:** `opacity: 0` → `1` with `translateY(10px)` → `0`, staggered delays
- **SVG arrow animations:** `stroke-dasharray` + `stroke-dashoffset` for "drawing" effect
- **Number count-up (Slide 09):** JS `requestAnimationFrame` loop on slide enter

---

## Files to Create

| File | Action |
|------|--------|
| `video/assets/whitepaper-presentation.html` | Create (self-contained single HTML file) |
