# HTML Slide Deck Presentation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Create `video/assets/whitepaper-presentation.html` — a self-contained 10-slide HTML deck with Lingaro purple branding, custom SVG diagrams, animated builds, and keyboard navigation, based on `video/assets/whitepaper-d-agentic-workflow.md`.

**Architecture:** Single HTML file, no external dependencies (inline CSS + SVG + JS). 10 slides rendered as full-viewport `<div>` elements; only the active slide is visible. CSS `@keyframes` animations are triggered by adding an `.active` class to the current slide; removing and re-adding the class restarts animations when revisiting. SVG diagrams are hand-crafted inline SVG with staggered `animation-delay` on nodes and `stroke-dashoffset` transitions on path arrows.

**Tech Stack:** Vanilla HTML5, CSS3 (`@keyframes`, custom properties, `clip-path`), SVG, vanilla JavaScript (no frameworks, no CDN). System font stack only.

---

## Key files

| Path | Action |
|------|--------|
| `video/assets/whitepaper-presentation.html` | Create (primary output) |
| `video/assets/whitepaper-d-agentic-workflow.md` | Read for content |
| `video/assets/d4i-battle-card.html` | Read for colour palette reference |
| `docs/plans/2026-02-22-html-presentation-design.md` | Read for design spec |

---

## Task 1: HTML shell, CSS design system, slide navigation

**Files:**
- Create: `video/assets/whitepaper-presentation.html`

**Step 1: Create the file with the complete CSS and navigation system**

Create `video/assets/whitepaper-presentation.html` with the following content:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Agentic Analytics Development — Lingaro</title>
  <style>
    /* ── Reset ───────────────────────────────────────────────────── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    /* ── Design tokens ───────────────────────────────────────────── */
    :root {
      --purple-dark:   #6B2D8B;
      --purple-accent: #9B59B6;
      --purple-light:  #E8D5F0;
      --purple-mid:    #D4A8E8;
      --purple-deep:   #4A1D6A;
      --purple-deeper: #3A1255;
      --white:         #FFFFFF;
      --off-white:     #FAFAFA;
      --text-dark:     #1A1A2E;
      --text-mid:      #3D3D5C;
      --text-light:    #6B6B8A;
      --border:        #DDD5E8;
      --green-dark:    #1B5E20;
      --green-mid:     #2E7D32;
      --teal:          #00695C;
      --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif;
      --slide-bg-dark: linear-gradient(135deg, var(--purple-dark) 0%, var(--purple-deep) 55%, var(--purple-deeper) 100%);
    }

    /* ── Base ─────────────────────────────────────────────────────── */
    html, body {
      width: 100%; height: 100%;
      overflow: hidden;
      font-family: var(--font);
      background: #0D0010;
    }

    /* ── Slide system ─────────────────────────────────────────────── */
    .presentation { width: 100vw; height: 100vh; position: relative; }

    .slide {
      position: absolute; inset: 0;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      padding: 48px 64px;
      opacity: 0; pointer-events: none;
      transition: opacity 0.35s ease;
    }

    .slide.active {
      opacity: 1; pointer-events: auto;
    }

    /* Dark slide base */
    .slide-dark { background: var(--slide-bg-dark); color: var(--white); }
    /* Light slide base */
    .slide-light { background: var(--off-white); color: var(--text-dark); }

    /* Section label (small uppercase tag above headline) */
    .section-label {
      font-size: 0.7rem; letter-spacing: 0.15em; text-transform: uppercase;
      opacity: 0.7; margin-bottom: 10px;
    }
    .slide-dark .section-label { color: var(--purple-mid); }
    .slide-light .section-label { color: var(--purple-accent); }

    /* Slide headline */
    .slide-headline {
      font-size: 2.4rem; font-weight: 700; line-height: 1.15;
      margin-bottom: 16px; text-align: center;
    }
    .slide-light .slide-headline { color: var(--purple-deep); }

    /* Slide sub-headline */
    .slide-sub {
      font-size: 1.05rem; opacity: 0.85; text-align: center;
      max-width: 680px; line-height: 1.55;
      margin-bottom: 8px;
    }

    /* Left accent bar for light slides */
    .slide-light::before {
      content: '';
      position: absolute; left: 0; top: 0; bottom: 0;
      width: 6px;
      background: linear-gradient(to bottom, var(--purple-dark), var(--purple-accent));
    }

    /* ── @keyframes ───────────────────────────────────────────────── */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(18px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes popIn {
      from { opacity: 0; transform: scale(0.88); }
      to   { opacity: 1; transform: scale(1); }
    }
    @keyframes drawPath {
      from { stroke-dashoffset: var(--path-len); }
      to   { stroke-dashoffset: 0; }
    }

    /* Animation helper classes — only fire when slide is .active */
    .slide.active .a-fadeup   { animation: fadeUp 0.55s both; }
    .slide.active .a-fadein   { animation: fadeIn 0.55s both; }
    .slide.active .a-popin    { animation: popIn  0.45s both; }

    /* Stagger delays (apply to children) */
    .d1  { animation-delay: 0.1s !important; }
    .d2  { animation-delay: 0.3s !important; }
    .d3  { animation-delay: 0.5s !important; }
    .d4  { animation-delay: 0.7s !important; }
    .d5  { animation-delay: 0.9s !important; }
    .d6  { animation-delay: 1.1s !important; }
    .d7  { animation-delay: 1.3s !important; }
    .d8  { animation-delay: 1.5s !important; }
    .d9  { animation-delay: 1.7s !important; }
    .d10 { animation-delay: 1.9s !important; }
    .d11 { animation-delay: 2.1s !important; }
    .d12 { animation-delay: 2.3s !important; }

    /* ── Navigation ───────────────────────────────────────────────── */
    .nav {
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
      display: flex; align-items: center; gap: 20px;
      background: rgba(0,0,0,0.35); backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 32px; padding: 10px 20px;
      z-index: 100;
    }
    .nav button {
      background: none; border: none; cursor: pointer;
      color: #fff; font-size: 1.1rem; padding: 4px 8px;
      opacity: 0.75; transition: opacity 0.2s;
    }
    .nav button:hover { opacity: 1; }
    .nav-counter { color: #fff; font-size: 0.8rem; opacity: 0.7; min-width: 40px; text-align: center; }
  </style>
</head>
<body>
  <div class="presentation" id="presentation">
    <!-- SLIDE 01 -->
    <div class="slide slide-dark" id="slide-1"></div>
    <!-- SLIDE 02 -->
    <div class="slide slide-light" id="slide-2"></div>
    <!-- SLIDE 03 -->
    <div class="slide slide-light" id="slide-3"></div>
    <!-- SLIDE 04 -->
    <div class="slide slide-dark" id="slide-4"></div>
    <!-- SLIDE 05 -->
    <div class="slide slide-light" id="slide-5"></div>
    <!-- SLIDE 06 -->
    <div class="slide slide-light" id="slide-6"></div>
    <!-- SLIDE 07 -->
    <div class="slide slide-light" id="slide-7"></div>
    <!-- SLIDE 08 -->
    <div class="slide slide-dark" id="slide-8"></div>
    <!-- SLIDE 09 -->
    <div class="slide slide-light" id="slide-9"></div>
    <!-- SLIDE 10 -->
    <div class="slide slide-dark" id="slide-10"></div>
  </div>

  <nav class="nav">
    <button id="btn-prev" aria-label="Previous slide">&#8592;</button>
    <span class="nav-counter" id="nav-counter">1 / 10</span>
    <button id="btn-next" aria-label="Next slide">&#8594;</button>
  </nav>

  <script>
    const slides = document.querySelectorAll('.slide');
    const counter = document.getElementById('nav-counter');
    let current = 0;

    function goTo(n) {
      slides[current].classList.remove('active');
      current = Math.max(0, Math.min(n, slides.length - 1));
      // Force reflow so CSS animations restart from scratch on re-enter
      void slides[current].offsetWidth;
      slides[current].classList.add('active');
      counter.textContent = `${current + 1} / ${slides.length}`;
      // Trigger slide-specific JS hooks
      onSlideEnter(current);
    }

    function onSlideEnter(idx) {
      // Placeholders — implemented in later tasks
      if (idx === 8) startCountUp();     // slide 9
      if (idx === 7) initFlywheel();     // slide 8
    }

    // Stubs — will be implemented in Task 6 and Task 7
    function initFlywheel() {}
    function startCountUp() {}

    document.getElementById('btn-prev').addEventListener('click', () => goTo(current - 1));
    document.getElementById('btn-next').addEventListener('click', () => goTo(current + 1));
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); goTo(current + 1); }
      if (e.key === 'ArrowLeft')                   { e.preventDefault(); goTo(current - 1); }
    });

    goTo(0);
  </script>
</body>
</html>
```

**Step 2: Verify in browser**

Open `video/assets/whitepaper-presentation.html` in a browser:
- Page is black (slides are empty, no content yet)
- Counter shows "1 / 10"
- Arrow keys / buttons change counter between 1/10 and 10/10
- No console errors

**Step 3: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): scaffold HTML shell with navigation system"
```

---

## Task 2: Slides 01 (Title) and 02 (Problem)

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Replace `#slide-1` inner HTML and add title slide CSS**

Inside `<style>`, add after the navigation styles:

```css
/* ── Slide 01: Title ─────────────────────────────────────────── */
#slide-1 { justify-content: center; align-items: center; text-align: center; position: relative; overflow: hidden; }

#slide-1 .title-tag {
  font-size: 0.65rem; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--purple-mid); margin-bottom: 18px;
}
#slide-1 .title-main {
  font-size: 3rem; font-weight: 800; line-height: 1.1;
  color: var(--white); margin-bottom: 18px; max-width: 820px;
}
#slide-1 .title-sub {
  font-size: 1.25rem; color: var(--purple-light); font-weight: 400;
  max-width: 640px; line-height: 1.5; margin-bottom: 32px;
}
#slide-1 .title-meta {
  font-size: 0.8rem; color: rgba(255,255,255,0.45); letter-spacing: 0.05em;
}
#slide-1 .lingaro-badge {
  position: absolute; top: 28px; left: 40px;
  font-size: 0.85rem; font-weight: 700; letter-spacing: 0.12em;
  color: rgba(255,255,255,0.55); text-transform: uppercase;
}
/* Decorative dots background */
#slide-1 .bg-dots {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.18;
}

/* ── Slide 02: Problem ────────────────────────────────────────── */
#slide-2 { align-items: flex-start; padding-top: 56px; }
#slide-2 .cards-row {
  display: flex; gap: 24px; margin-top: 28px; width: 100%; max-width: 880px;
}
.problem-card {
  flex: 1; background: var(--white);
  border: 1px solid var(--border);
  border-radius: 14px; padding: 28px 24px;
  box-shadow: 0 4px 18px rgba(107,45,139,0.10);
  border-top: 4px solid var(--purple-accent);
}
.problem-card .card-icon { font-size: 1.8rem; margin-bottom: 12px; }
.problem-card .card-title { font-size: 1rem; font-weight: 700; color: var(--purple-deep); margin-bottom: 8px; }
.problem-card .card-body  { font-size: 0.88rem; color: var(--text-mid); line-height: 1.55; }
.problem-closing {
  margin-top: 28px; max-width: 880px;
  font-size: 1.05rem; font-weight: 600; color: var(--purple-deep);
  padding: 16px 24px; background: var(--purple-light);
  border-radius: 8px; border-left: 4px solid var(--purple-dark);
}
```

Replace the empty `#slide-1` div with:

```html
<div class="slide slide-dark" id="slide-1">
  <span class="lingaro-badge a-fadein d1">Lingaro</span>
  <!-- Decorative SVG dots -->
  <svg class="bg-dots" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
    <defs>
      <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="2" fill="white"/>
      </pattern>
    </defs>
    <rect width="1200" height="700" fill="url(#dots)"/>
  </svg>
  <div class="title-tag a-fadein d1">A Whitepaper by Lingaro Group &nbsp;·&nbsp; February 2026</div>
  <h1 class="title-main a-fadeup d2">Agentic Analytics<br>Development</h1>
  <p class="title-sub a-fadeup d3">How LingAIrian and D4I Deliver<br><strong style="color:var(--purple-mid)">4× Value, 4× Speed</strong></p>
  <div class="title-meta a-fadein d4">AI-Accelerated Analytics · From Requirements to Maintenance</div>
</div>
```

Replace the empty `#slide-2` div with:

```html
<div class="slide slide-light" id="slide-2">
  <div style="max-width:880px;width:100%">
    <div class="section-label a-fadein d1">The Problem</div>
    <h2 class="slide-headline a-fadeup d2" style="text-align:left">Knowledge That Never Compounds</h2>
    <p class="slide-sub a-fadeup d3" style="text-align:left;max-width:100%">
      Every analytics engagement starts the same way — and the same weeks disappear into familiar territory.
    </p>
    <div class="cards-row">
      <div class="problem-card a-fadeup d4">
        <div class="card-icon">🔒</div>
        <div class="card-title">Knowledge locked in heads</div>
        <div class="card-body">Domain expertise lives in engineers who built the last version, in documentation nobody updates, in retrospectives filed and forgotten.</div>
      </div>
      <div class="problem-card a-fadeup d5">
        <div class="card-icon">⏱</div>
        <div class="card-title">Every project starts from zero</div>
        <div class="card-body">KPI definitions exist in four spreadsheets contradicting each other in three. Transformation logic that someone already built gets rebuilt from scratch.</div>
      </div>
      <div class="problem-card a-fadeup d6">
        <div class="card-icon">💸</div>
        <div class="card-title">Real cost: time, budget, patience</div>
        <div class="card-body">Business stakeholders expected insights weeks ago. The medallion pipeline takes shape slowly, painstakingly — from scratch, again.</div>
      </div>
    </div>
    <div class="problem-closing a-fadeup d7">
      The bottleneck isn't engineering effort — it's knowledge retrieval.
    </div>
  </div>
</div>
```

**Step 2: Verify in browser**

- Slide 1: title appears with staggered fade-in; dots pattern visible in background; "LINGARO" top-left
- Slide 2: 3 cards build in left-to-right; closing quote fades in last
- Revisiting slides replays animations

**Step 3: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slides 01 (title) and 02 (problem)"
```

---

## Task 3: Slide 03 — System Architecture SVG

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Add CSS for the architecture slide**

Inside `<style>`, add:

```css
/* ── Slide 03: System Architecture ───────────────────────────── */
#slide-3 { align-items: flex-start; padding-top: 44px; }
#slide-3 .arch-container {
  width: 100%; max-width: 920px;
  margin-top: 16px;
}
.arch-svg { width: 100%; height: auto; overflow: visible; }

/* Group background boxes */
.grp-d4i   { fill: rgba(107, 45, 139, 0.08); stroke: rgba(107,45,139,0.25); stroke-width: 1.5; }
.grp-client { fill: rgba(0, 105, 92, 0.07);  stroke: rgba(0,105,92,0.25);   stroke-width: 1.5; }
.grp-ling  { fill: rgba(74, 29, 106, 0.12);  stroke: rgba(74,29,106,0.35);  stroke-width: 1.5; }
.grp-out   { fill: rgba(27, 94, 32, 0.07);   stroke: rgba(27,94,32,0.25);   stroke-width: 1.5; }

/* Node boxes */
.node-d4i   { fill: var(--purple-accent); }
.node-client { fill: #00695C; }
.node-agent { fill: var(--purple-deep); }
.node-out   { fill: #2E7D32; }

/* Group label text */
.grp-label {
  font-family: var(--font); font-size: 9px; font-weight: 700;
  letter-spacing: 0.1em; text-transform: uppercase;
}
.grp-label-d4i   { fill: var(--purple-dark); }
.grp-label-client { fill: #00695C; }
.grp-label-ling  { fill: var(--purple-deeper); }
.grp-label-out   { fill: #1B5E20; }

/* Node text */
.node-text { font-family: var(--font); font-size: 9px; fill: white; font-weight: 500; }

/* Connection arrows */
.conn-arrow { fill: none; stroke: rgba(107,45,139,0.45); stroke-width: 2; }
.conn-arrow-head { fill: rgba(107,45,139,0.45); }

/* Animated SVG nodes */
.arch-svg .anim-node { opacity: 0; }
.slide.active .arch-svg .anim-node { animation: fadeIn 0.4s both; }
.arch-svg .anim-arrow { opacity: 0; }
.slide.active .arch-svg .anim-arrow { animation: fadeIn 0.5s both; }
```

**Step 2: Replace `#slide-3` with this content** (inline SVG — all coordinates are hardcoded):

The SVG uses a viewBox of `0 0 860 380`. Layout:
- D4I group:     x=5,   y=5,   width=165, height=242  (6 nodes)
- Client group:  x=5,   y=255, width=165, height=118  (3 nodes)
- LingAIrian:    x=235, y=5,   width=180, height=368  (6 agent nodes)
- Outputs:       x=615, y=5,   width=240, height=368  (6 output nodes)
- Arrows: group-level single paths

Node dimensions: width=145, height=28, rx=6
Node vertical spacing (inside group): 36px
D4I first node y=22 (inside group so absolute y = 27)

```html
<div class="slide slide-light" id="slide-3">
  <div style="max-width:940px;width:100%">
    <div class="section-label a-fadein d1">The System</div>
    <h2 class="slide-headline a-fadeup d2" style="text-align:left">LingAIrian + D4I + Client Data</h2>
    <div class="arch-container a-fadein d3">
      <svg class="arch-svg" viewBox="0 0 860 385" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" class="conn-arrow-head"/>
          </marker>
        </defs>

        <!-- D4I group box -->
        <rect class="grp-d4i" x="5" y="5" width="165" height="242" rx="10"/>
        <text class="grp-label grp-label-d4i" x="87" y="22" text-anchor="middle">D4I Knowledge</text>

        <!-- D4I nodes (6), y starts at 30, spacing 36 -->
        <g class="anim-node d3"><rect class="node-d4i" x="15" y="30" width="145" height="28" rx="5"/><text class="node-text" x="87" y="48" text-anchor="middle">Source Catalog</text></g>
        <g class="anim-node d4"><rect class="node-d4i" x="15" y="66" width="145" height="28" rx="5"/><text class="node-text" x="87" y="84" text-anchor="middle">Use Case Glossary &amp; KPIs</text></g>
        <g class="anim-node d5"><rect class="node-d4i" x="15" y="102" width="145" height="28" rx="5"/><text class="node-text" x="87" y="120" text-anchor="middle">Common Data Models</text></g>
        <g class="anim-node d6"><rect class="node-d4i" x="15" y="138" width="145" height="28" rx="5"/><text class="node-text" x="87" y="156" text-anchor="middle">Source-to-Target Mappings</text></g>
        <g class="anim-node d7"><rect class="node-d4i" x="15" y="174" width="145" height="28" rx="5"/><text class="node-text" x="87" y="192" text-anchor="middle">Pipeline Templates (B/S/G)</text></g>
        <g class="anim-node d8"><rect class="node-d4i" x="15" y="210" width="145" height="28" rx="5"/><text class="node-text" x="87" y="228" text-anchor="middle">Visualization Templates</text></g>

        <!-- Client group box -->
        <rect class="grp-client" x="5" y="255" width="165" height="125" rx="10"/>
        <text class="grp-label grp-label-client" x="87" y="272" text-anchor="middle">Client Data Sources</text>

        <!-- Client nodes (3) -->
        <g class="anim-node d8"><rect class="node-client" x="15" y="280" width="145" height="24" rx="5"/><text class="node-text" x="87" y="296" text-anchor="middle">Source Systems &amp; Schemas</text></g>
        <g class="anim-node d9"><rect class="node-client" x="15" y="310" width="145" height="24" rx="5"/><text class="node-text" x="87" y="326" text-anchor="middle">Business Rules</text></g>
        <g class="anim-node d10"><rect class="node-client" x="15" y="340" width="145" height="24" rx="5"/><text class="node-text" x="87" y="356" text-anchor="middle">Target Environment</text></g>

        <!-- LingAIrian group box -->
        <rect class="grp-ling" x="233" y="5" width="185" height="375" rx="10"/>
        <text class="grp-label grp-label-ling" x="325" y="22" text-anchor="middle">LingAIrian Agents</text>

        <!-- Agent nodes (6), y starts at 30, spacing 58 -->
        <g class="anim-node d9"><rect class="node-agent" x="243" y="30" width="165" height="32" rx="5"/><text class="node-text" x="325" y="50" text-anchor="middle">Requirements Agent</text></g>
        <g class="anim-node d9"><rect class="node-agent" x="243" y="88" width="165" height="32" rx="5"/><text class="node-text" x="325" y="108" text-anchor="middle">Architecture Agent</text></g>
        <g class="anim-node d9"><rect class="node-agent" x="243" y="146" width="165" height="32" rx="5"/><text class="node-text" x="325" y="166" text-anchor="middle">Code Generation Agent</text></g>
        <g class="anim-node d9"><rect class="node-agent" x="243" y="204" width="165" height="32" rx="5"/><text class="node-text" x="325" y="224" text-anchor="middle">Testing Agent</text></g>
        <g class="anim-node d9"><rect class="node-agent" x="243" y="262" width="165" height="32" rx="5"/><text class="node-text" x="325" y="282" text-anchor="middle">Deployment Agent</text></g>
        <g class="anim-node d9"><rect class="node-agent" x="243" y="320" width="165" height="32" rx="5"/><text class="node-text" x="325" y="340" text-anchor="middle">Maintenance Agent</text></g>

        <!-- Arrows D4I → LingAIrian and Client → LingAIrian -->
        <g class="anim-arrow d10">
          <path class="conn-arrow" d="M 170 126 C 200 126 210 190 233 190" marker-end="url(#ah)"/>
          <path class="conn-arrow" d="M 170 317 C 200 317 210 280 233 280" marker-end="url(#ah)"/>
        </g>

        <!-- Outputs group box -->
        <rect class="grp-out" x="615" y="5" width="240" height="375" rx="10"/>
        <text class="grp-label grp-label-out" x="735" y="22" text-anchor="middle">Deliverables</text>

        <!-- Output nodes (6) -->
        <g class="anim-node d11"><rect class="node-out" x="625" y="30" width="220" height="32" rx="5"/><text class="node-text" x="735" y="50" text-anchor="middle">User Stories &amp; KPI Specs</text></g>
        <g class="anim-node d11"><rect class="node-out" x="625" y="88" width="220" height="32" rx="5"/><text class="node-text" x="735" y="108" text-anchor="middle">Data Models &amp; Architecture</text></g>
        <g class="anim-node d11"><rect class="node-out" x="625" y="146" width="220" height="32" rx="5"/><text class="node-text" x="735" y="166" text-anchor="middle">PySpark Pipelines (B/S/G)</text></g>
        <g class="anim-node d11"><rect class="node-out" x="625" y="204" width="220" height="32" rx="5"/><text class="node-text" x="735" y="224" text-anchor="middle">Test Suites &amp; Quality Checks</text></g>
        <g class="anim-node d11"><rect class="node-out" x="625" y="262" width="220" height="32" rx="5"/><text class="node-text" x="735" y="282" text-anchor="middle">IaC Configs &amp; Deployment Plan</text></g>
        <g class="anim-node d11"><rect class="node-out" x="625" y="320" width="220" height="32" rx="5"/><text class="node-text" x="735" y="340" text-anchor="middle">Alerts &amp; Optimizations</text></g>

        <!-- Arrow LingAIrian → Outputs -->
        <g class="anim-arrow d12">
          <path class="conn-arrow" d="M 418 190 L 615 190" marker-end="url(#ah)"/>
        </g>
      </svg>
    </div>
    <p class="a-fadein d12" style="font-size:0.8rem;color:var(--text-light);margin-top:10px;text-align:center">
      D4I tells LingAIrian <em>how</em> to approach analytics engineering &nbsp;·&nbsp; Client data tells it <em>what</em> to work with
    </p>
  </div>
</div>
```

**Step 3: Verify in browser**

Navigate to slide 3. D4I nodes appear first (d3–d8), then client nodes (d8–d10), then LingAIrian agents and arrows (d9–d10), then outputs (d11), then the final arrow (d12). Revisit the slide — animations replay from scratch.

**Step 4: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slide 03 system architecture SVG"
```

---

## Task 4: Slide 04 — SDLC Hexagons (interactive)

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Add CSS for the hexagon slide**

Inside `<style>`, add:

```css
/* ── Slide 04: SDLC hexagons ─────────────────────────────────── */
#slide-4 { align-items: center; padding: 36px 48px; }
#slide-4 .hex-row { display: flex; gap: 0; align-items: center; margin: 24px 0 20px; }

.hex-wrap {
  display: flex; flex-direction: column; align-items: center;
  cursor: pointer; position: relative;
}
.hex-wrap .hex-connector {
  width: 32px; height: 3px; background: rgba(255,255,255,0.25);
  align-self: center; flex-shrink: 0;
}
.hex-svg { width: 120px; height: 104px; }
.hex-poly {
  fill: rgba(255,255,255,0.10);
  stroke: rgba(255,255,255,0.35); stroke-width: 2;
  transition: fill 0.25s, stroke 0.25s;
}
.hex-wrap.active .hex-poly, .hex-wrap:hover .hex-poly {
  fill: rgba(155,89,182,0.45);
  stroke: rgba(255,255,255,0.85); stroke-width: 2.5;
}
.hex-num {
  font-family: var(--font); font-size: 22px; font-weight: 800;
  fill: rgba(255,255,255,0.5); transition: fill 0.25s;
}
.hex-wrap.active .hex-num { fill: white; }
.hex-name {
  font-family: var(--font); font-size: 9.5px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.06em;
  fill: rgba(255,255,255,0.7);
}
.hex-wrap.active .hex-name { fill: white; }

/* Detail panel */
.hex-detail {
  background: rgba(255,255,255,0.10);
  border: 1px solid rgba(255,255,255,0.25);
  border-radius: 14px; padding: 20px 28px;
  max-width: 780px; width: 100%;
  display: none;
  animation: fadeUp 0.3s both;
}
.hex-detail.visible { display: flex; gap: 32px; align-items: center; }
.detail-col { flex: 1; }
.detail-pill {
  display: inline-block; border-radius: 20px; padding: 5px 14px;
  font-size: 0.75rem; font-weight: 600; margin-bottom: 8px;
}
.pill-d4i    { background: rgba(155,89,182,0.35); color: var(--purple-light); border: 1px solid rgba(155,89,182,0.5); }
.pill-client { background: rgba(0,105,92,0.30);   color: #B2DFDB;             border: 1px solid rgba(0,105,92,0.5); }
.pill-out    { background: rgba(46,125,50,0.30);   color: #C8E6C9;             border: 1px solid rgba(46,125,50,0.5); }
.detail-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; opacity: 0.55; margin-bottom: 4px; color: white; }
.detail-value { font-size: 0.9rem; color: white; font-weight: 500; line-height: 1.4; }
.detail-agent-badge {
  background: var(--purple-deep); border: 1.5px solid var(--purple-accent);
  border-radius: 8px; padding: 12px 18px; text-align: center;
  flex: 0 0 auto; min-width: 140px;
}
.detail-agent-badge .agent-name { font-size: 0.85rem; font-weight: 700; color: white; }
.detail-agent-badge .agent-label { font-size: 0.65rem; opacity: 0.55; color: white; text-transform: uppercase; letter-spacing: 0.08em; }

#slide-4 .hex-hint {
  font-size: 0.7rem; opacity: 0.4; color: white; letter-spacing: 0.05em;
}
```

**Step 2: Replace `#slide-4` with this content**

```html
<div class="slide slide-dark" id="slide-4">
  <div class="section-label a-fadein d1">The Workflow</div>
  <h2 class="slide-headline a-fadeup d2">Six Phases, Six Agents</h2>

  <div class="hex-row a-fadein d3">
    <!-- 6 hexagons + 5 connectors -->
    <!-- Hexagon polygon points for flat-top hex, r=50: (50,0),(25,43),(−25,43),(−50,0),(−25,−43),(25,−43) translated to center 60,52 -->
    <!-- points="110,52 85,95 35,95 10,52 35,9 85,9" -->

    <div class="hex-wrap" data-phase="0">
      <svg class="hex-svg" viewBox="0 0 120 104"><polygon class="hex-poly" points="110,52 85,95 35,95 10,52 35,9 85,9"/><text class="hex-num" x="60" y="48" text-anchor="middle">1</text><text class="hex-name" x="60" y="64" text-anchor="middle">Requirements</text></svg>
    </div>
    <div class="hex-connector"></div>
    <div class="hex-wrap" data-phase="1">
      <svg class="hex-svg" viewBox="0 0 120 104"><polygon class="hex-poly" points="110,52 85,95 35,95 10,52 35,9 85,9"/><text class="hex-num" x="60" y="48" text-anchor="middle">2</text><text class="hex-name" x="60" y="64" text-anchor="middle">Design</text></svg>
    </div>
    <div class="hex-connector"></div>
    <div class="hex-wrap" data-phase="2">
      <svg class="hex-svg" viewBox="0 0 120 104"><polygon class="hex-poly" points="110,52 85,95 35,95 10,52 35,9 85,9"/><text class="hex-num" x="60" y="48" text-anchor="middle">3</text><text class="hex-name" x="60" y="64" text-anchor="middle">Implementation</text></svg>
    </div>
    <div class="hex-connector"></div>
    <div class="hex-wrap" data-phase="3">
      <svg class="hex-svg" viewBox="0 0 120 104"><polygon class="hex-poly" points="110,52 85,95 35,95 10,52 35,9 85,9"/><text class="hex-num" x="60" y="48" text-anchor="middle">4</text><text class="hex-name" x="60" y="64" text-anchor="middle">Testing</text></svg>
    </div>
    <div class="hex-connector"></div>
    <div class="hex-wrap" data-phase="4">
      <svg class="hex-svg" viewBox="0 0 120 104"><polygon class="hex-poly" points="110,52 85,95 35,95 10,52 35,9 85,9"/><text class="hex-num" x="60" y="48" text-anchor="middle">5</text><text class="hex-name" x="60" y="64" text-anchor="middle">Deployment</text></svg>
    </div>
    <div class="hex-connector"></div>
    <div class="hex-wrap" data-phase="5">
      <svg class="hex-svg" viewBox="0 0 120 104"><polygon class="hex-poly" points="110,52 85,95 35,95 10,52 35,9 85,9"/><text class="hex-num" x="60" y="48" text-anchor="middle">6</text><text class="hex-name" x="60" y="64" text-anchor="middle">Maintenance</text></svg>
    </div>
  </div>

  <!-- Detail panel — shown on hexagon click -->
  <div class="hex-detail" id="hex-detail"></div>

  <div class="hex-hint a-fadein d4" style="margin-top:16px">Click a phase to explore · ← → to navigate slides</div>
</div>
```

**Step 3: Add JavaScript for hexagon interactivity**

Inside the `<script>` tag, before the `goTo(0)` line, add:

```javascript
// ── SDLC Hexagons ──────────────────────────────────────────────
const PHASES = [
  {
    d4i: 'KPI Catalog + Business Glossary',
    client: 'Stakeholder Briefs & Interviews',
    agent: 'Requirements Agent',
    output: 'User Stories & KPI Specs',
    stat: 'Week of workshops → a morning'
  },
  {
    d4i: 'Common Data Models + STTMs',
    client: 'Source Schemas & ERDs',
    agent: 'Architecture Agent',
    output: 'Data Model & Architecture Proposal',
    stat: '3–4 weeks → under 1 week'
  },
  {
    d4i: 'Pipeline Templates (Bronze/Silver/Gold)',
    client: 'Source Tables & Transformations',
    agent: 'Code Generation Agent',
    output: 'PySpark Pipelines — all medallion layers',
    stat: 'Months of dev → weeks'
  },
  {
    d4i: 'Validation Rules & Known Edge Cases',
    client: 'Actual Production Data',
    agent: 'Testing Agent',
    output: 'Test Suite & Data Quality Checks',
    stat: 'Dedicated QA sprint → a byproduct'
  },
  {
    d4i: 'Reference Architectures (Fabric/Databricks)',
    client: 'Target Environment Config',
    agent: 'Deployment Agent',
    output: 'IaC Configs & Deployment Plan',
    stat: '2–3 weeks of config → days'
  },
  {
    d4i: 'Known Operational Patterns & Baselines',
    client: 'Live Metrics & Logs',
    agent: 'Maintenance Agent',
    output: 'Anomaly Alerts & Optimisations',
    stat: 'Confirmed fixes feed back into D4I'
  }
];

const hexWraps = document.querySelectorAll('.hex-wrap');
const hexDetail = document.getElementById('hex-detail');

function renderPhaseDetail(idx) {
  const p = PHASES[idx];
  hexDetail.innerHTML = `
    <div class="detail-col">
      <div class="detail-label">D4I Input</div>
      <div class="detail-pill pill-d4i">${p.d4i}</div>
    </div>
    <div class="detail-agent-badge">
      <div class="agent-label">Agent</div>
      <div class="agent-name">${p.agent}</div>
    </div>
    <div class="detail-col">
      <div class="detail-label">Client Input</div>
      <div class="detail-pill pill-client">${p.client}</div>
    </div>
    <div class="detail-col">
      <div class="detail-label">Output</div>
      <div class="detail-pill pill-out">${p.output}</div>
    </div>
    <div class="detail-col" style="flex:0 0 auto">
      <div class="detail-label">Speed gain</div>
      <div class="detail-value" style="font-size:0.8rem;opacity:0.8">${p.stat}</div>
    </div>
  `;
  hexDetail.classList.add('visible');
}

hexWraps.forEach(wrap => {
  wrap.addEventListener('click', () => {
    hexWraps.forEach(w => w.classList.remove('active'));
    wrap.classList.add('active');
    renderPhaseDetail(parseInt(wrap.dataset.phase));
  });
});
```

**Step 4: Verify in browser**

- Navigate to slide 4. 6 hexagons appear with fade-in animation
- Click hexagon 1 → detail panel slides up showing Requirements phase details
- Click hexagon 4 → detail panel updates to Testing phase
- Navigating away and back resets the hexagons and hides the detail panel (the `.visible` class stays but `.hex-detail` is hidden when `hex-detail.innerHTML` is cleared on re-enter — add `hexDetail.classList.remove('visible'); hexWraps.forEach(w => w.classList.remove('active'));` to `onSlideEnter` when `idx === 3`)

Add to `onSlideEnter`:
```javascript
if (idx === 3) {
  hexDetail.classList.remove('visible');
  hexWraps.forEach(w => w.classList.remove('active'));
}
```

**Step 5: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slide 04 SDLC hexagons with interactive detail panel"
```

---

## Task 5: Slides 05–07 — Phase detail pairs

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Add CSS for phase pair slides**

Inside `<style>`, add:

```css
/* ── Slides 05–07: Phase pairs ───────────────────────────────── */
.phase-slide { align-items: flex-start; padding-top: 44px; }
.phase-cols { display: flex; gap: 32px; margin-top: 20px; width: 100%; max-width: 880px; }
.phase-col {
  flex: 1; background: var(--white);
  border: 1px solid var(--border); border-radius: 14px; padding: 28px 24px;
  box-shadow: 0 4px 16px rgba(107,45,139,0.08);
}
.phase-badge {
  display: inline-flex; align-items: center; gap: 8px;
  background: var(--purple-dark); color: white;
  border-radius: 20px; padding: 4px 14px 4px 4px;
  font-size: 0.75rem; font-weight: 700; margin-bottom: 14px;
}
.phase-badge-num {
  background: rgba(255,255,255,0.2); border-radius: 50%;
  width: 22px; height: 22px; display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 800;
}
.phase-title { font-size: 1.2rem; font-weight: 700; color: var(--purple-deep); margin-bottom: 18px; }
.phase-row { margin-bottom: 12px; }
.phase-row .row-label {
  font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.1em;
  color: var(--text-light); margin-bottom: 4px;
}
.phase-pill {
  display: inline-block; border-radius: 16px; padding: 4px 12px;
  font-size: 0.8rem; font-weight: 600; line-height: 1.4;
}
.pill-purple { background: var(--purple-light); color: var(--purple-deep); }
.pill-grey   { background: #F0F4F8; color: var(--text-mid); border: 1px solid #E2E8F0; }
.pill-green  { background: #E8F5E9; color: #1B5E20; }
.phase-stat {
  margin-top: 16px; padding: 10px 14px;
  background: var(--purple-light); border-radius: 8px;
  font-size: 0.82rem; font-weight: 600; color: var(--purple-deep);
  border-left: 3px solid var(--purple-accent);
}
```

**Step 2: Replace slides 5, 6, and 7 with phase pair content**

Replace `#slide-5`:

```html
<div class="slide slide-light phase-slide" id="slide-5">
  <div style="max-width:880px;width:100%">
    <div class="section-label a-fadein d1">The Workflow · Phases 1 – 2</div>
    <h2 class="slide-headline a-fadeup d2" style="text-align:left">Requirements &amp; Design</h2>
    <div class="phase-cols">
      <div class="phase-col a-fadeup d3">
        <div class="phase-badge"><span class="phase-badge-num">1</span> Requirements</div>
        <div class="phase-title">AI Extracts, D4I Defines</div>
        <div class="phase-row"><div class="row-label">D4I Input</div><span class="phase-pill pill-purple">KPI Catalog &amp; Business Glossary</span></div>
        <div class="phase-row"><div class="row-label">Client Input</div><span class="phase-pill pill-grey">Stakeholder Briefs &amp; Interview Transcripts</span></div>
        <div class="phase-row"><div class="row-label">Output</div><span class="phase-pill pill-green">User Stories &amp; KPI Specifications</span></div>
        <div class="phase-stat">Week of definition workshops → a morning</div>
      </div>
      <div class="phase-col a-fadeup d4">
        <div class="phase-badge"><span class="phase-badge-num">2</span> Design</div>
        <div class="phase-title">AI Proposes, D4I Validates</div>
        <div class="phase-row"><div class="row-label">D4I Input</div><span class="phase-pill pill-purple">Common Data Models + Source-to-Target Mappings</span></div>
        <div class="phase-row"><div class="row-label">Client Input</div><span class="phase-pill pill-grey">Source Schemas &amp; ERDs</span></div>
        <div class="phase-row"><div class="row-label">Output</div><span class="phase-pill pill-green">Data Model &amp; Architecture Proposal</span></div>
        <div class="phase-stat">3–4 weeks of modelling → under 1 week</div>
      </div>
    </div>
  </div>
</div>
```

Replace `#slide-6`:

```html
<div class="slide slide-light phase-slide" id="slide-6">
  <div style="max-width:880px;width:100%">
    <div class="section-label a-fadein d1">The Workflow · Phases 3 – 4</div>
    <h2 class="slide-headline a-fadeup d2" style="text-align:left">Implementation &amp; Testing</h2>
    <div class="phase-cols">
      <div class="phase-col a-fadeup d3">
        <div class="phase-badge"><span class="phase-badge-num">3</span> Implementation</div>
        <div class="phase-title">AI Generates, D4I Scaffolds</div>
        <div class="phase-row"><div class="row-label">D4I Input</div><span class="phase-pill pill-purple">Pipeline Templates — Bronze / Silver / Gold</span></div>
        <div class="phase-row"><div class="row-label">Client Input</div><span class="phase-pill pill-grey">Source Tables &amp; Business Rules</span></div>
        <div class="phase-row"><div class="row-label">Output</div><span class="phase-pill pill-green">PySpark Pipelines — all medallion layers</span></div>
        <div class="phase-stat">Months of pipeline development → weeks</div>
      </div>
      <div class="phase-col a-fadeup d4">
        <div class="phase-badge"><span class="phase-badge-num">4</span> Testing</div>
        <div class="phase-title">AI Covers, D4I Specifies</div>
        <div class="phase-row"><div class="row-label">D4I Input</div><span class="phase-pill pill-purple">Validation Rules &amp; Known Edge Cases</span></div>
        <div class="phase-row"><div class="row-label">Client Input</div><span class="phase-pill pill-grey">Actual Production Data</span></div>
        <div class="phase-row"><div class="row-label">Output</div><span class="phase-pill pill-green">Test Suite &amp; Data Quality Checks</span></div>
        <div class="phase-stat">Dedicated QA sprint → a byproduct of implementation</div>
      </div>
    </div>
  </div>
</div>
```

Replace `#slide-7`:

```html
<div class="slide slide-light phase-slide" id="slide-7">
  <div style="max-width:880px;width:100%">
    <div class="section-label a-fadein d1">The Workflow · Phases 5 – 6</div>
    <h2 class="slide-headline a-fadeup d2" style="text-align:left">Deployment &amp; Maintenance</h2>
    <div class="phase-cols">
      <div class="phase-col a-fadeup d3">
        <div class="phase-badge"><span class="phase-badge-num">5</span> Deployment</div>
        <div class="phase-title">AI Configures, D4I Guides</div>
        <div class="phase-row"><div class="row-label">D4I Input</div><span class="phase-pill pill-purple">Reference Architectures — MS Fabric &amp; Databricks</span></div>
        <div class="phase-row"><div class="row-label">Client Input</div><span class="phase-pill pill-grey">Target Environment Configuration</span></div>
        <div class="phase-row"><div class="row-label">Output</div><span class="phase-pill pill-green">IaC Configs, Deployment Plan &amp; Monitoring Setup</span></div>
        <div class="phase-stat">2–3 weeks of environment config → days</div>
      </div>
      <div class="phase-col a-fadeup d4">
        <div class="phase-badge"><span class="phase-badge-num">6</span> Maintenance</div>
        <div class="phase-title">AI Monitors, D4I Evolves</div>
        <div class="phase-row"><div class="row-label">D4I Input</div><span class="phase-pill pill-purple">Known Operational Patterns &amp; Baselines</span></div>
        <div class="phase-row"><div class="row-label">Client Input</div><span class="phase-pill pill-grey">Live Pipeline Metrics &amp; Logs</span></div>
        <div class="phase-row"><div class="row-label">Output</div><span class="phase-pill pill-green">Anomaly Alerts &amp; Optimisation Recommendations</span></div>
        <div class="phase-stat">Confirmed resolutions feed back into D4I</div>
      </div>
    </div>
  </div>
</div>
```

**Step 3: Verify in browser**

Slides 5, 6, 7 all render two-column layouts. Phase badge, D4I pill (purple), client pill (grey), output pill (green), and stat bar all visible. Left column fades in before right column.

**Step 4: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slides 05-07 phase detail pairs"
```

---

## Task 6: Slide 08 — Flywheel SVG

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Add flywheel CSS**

Inside `<style>`, add:

```css
/* ── Slide 08: Flywheel ──────────────────────────────────────── */
#slide-8 { align-items: center; }
.flywheel-svg { width: 460px; height: 380px; margin: 8px 0; }
.fw-node rect {
  fill: rgba(255,255,255,0.12);
  stroke: rgba(255,255,255,0.45); stroke-width: 1.5; rx: 10;
}
.fw-node text { font-family: var(--font); font-size: 11px; fill: white; font-weight: 600; }
.fw-arc {
  fill: none;
  stroke: rgba(155,89,182,0.75); stroke-width: 2.5;
  stroke-dasharray: 200; stroke-dashoffset: 200;
  transition: stroke-dashoffset 0.9s ease;
}
.fw-arc.drawn { stroke-dashoffset: 0; }
.fw-arrowhead { fill: rgba(155,89,182,0.85); }
```

**Step 2: Replace `#slide-8`**

The flywheel SVG has 4 nodes:
- Top (230, 30): "New Project Begins"
- Right (370, 175): "LingAIrian Draws on D4I"
- Bottom (230, 310): "Faster Delivery · Higher Quality"
- Left (60, 175): "D4I Expands & Refines"

Arcs connect them clockwise (top→right→bottom→left→top).

```html
<div class="slide slide-dark" id="slide-8">
  <div class="section-label a-fadein d1">The Flywheel</div>
  <h2 class="slide-headline a-fadeup d2">Knowledge That Compounds</h2>

  <svg class="flywheel-svg" viewBox="0 0 460 380" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="fwah" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
        <path d="M0,0 L0,6 L8,3 z" class="fw-arrowhead"/>
      </marker>
    </defs>

    <!-- Arc: Top → Right (clockwise quarter) -->
    <path id="fw-arc-1" class="fw-arc" d="M 310,60 C 370,60 390,110 390,175" marker-end="url(#fwah)"/>
    <!-- Arc: Right → Bottom -->
    <path id="fw-arc-2" class="fw-arc" d="M 390,225 C 390,290 340,330 280,335" marker-end="url(#fwah)"/>
    <!-- Arc: Bottom → Left -->
    <path id="fw-arc-3" class="fw-arc" d="M 180,335 C 120,330 70,290 70,225" marker-end="url(#fwah)"/>
    <!-- Arc: Left → Top -->
    <path id="fw-arc-4" class="fw-arc" d="M 70,125 C 70,60 130,30 200,28" marker-end="url(#fwah)"/>

    <!-- Node: Top -->
    <g class="fw-node a-popin d3">
      <rect x="155" y="14" width="160" height="44" rx="10"/>
      <text x="235" y="33" text-anchor="middle">New Project</text>
      <text x="235" y="48" text-anchor="middle">Begins</text>
    </g>

    <!-- Node: Right -->
    <g class="fw-node a-popin d5">
      <rect x="300" y="153" width="155" height="44" rx="10"/>
      <text x="377" y="172" text-anchor="middle">LingAIrian Draws</text>
      <text x="377" y="187" text-anchor="middle">on D4I</text>
    </g>

    <!-- Node: Bottom -->
    <g class="fw-node a-popin d7">
      <rect x="130" y="318" width="200" height="44" rx="10"/>
      <text x="230" y="337" text-anchor="middle">Faster Delivery</text>
      <text x="230" y="352" text-anchor="middle">Higher Quality</text>
    </g>

    <!-- Node: Left -->
    <g class="fw-node a-popin d9">
      <rect x="5" y="153" width="160" height="44" rx="10"/>
      <text x="85" y="172" text-anchor="middle">D4I Expands</text>
      <text x="85" y="187" text-anchor="middle">&amp; Refines</text>
    </g>
  </svg>

  <p class="a-fadein d11" style="font-size:0.9rem;opacity:0.75;text-align:center;max-width:540px;line-height:1.55">
    Every engagement enriches D4I. New source mappings, KPI variants, pipeline edge cases — each addition accelerates every project that follows.
  </p>
</div>
```

**Step 3: Implement `initFlywheel()` in `<script>`**

Replace the stub `function initFlywheel() {}` with:

```javascript
function initFlywheel() {
  const arcs = document.querySelectorAll('.fw-arc');
  // Reset
  arcs.forEach(a => a.classList.remove('drawn'));
  // Stagger the arc draws: each 0.8s apart
  arcs.forEach((arc, i) => {
    setTimeout(() => arc.classList.add('drawn'), 800 + i * 800);
  });
}
```

Note: the CSS `stroke-dasharray: 200` is an approximation. For the actual paths (Bezier curves ~200px long) this will work visually. If an arc looks wrong (too long/short dasharray), increase or decrease the `stroke-dasharray` value in CSS for that arc. A robust alternative: after the SVG renders, call `arc.style.strokeDasharray = arc.getTotalLength()` and `arc.style.strokeDashoffset = arc.getTotalLength()` for each arc, then the `drawn` class sets `strokeDashoffset: 0` via CSS transition.

More robust implementation — replace the function body with:

```javascript
function initFlywheel() {
  const arcs = document.querySelectorAll('.fw-arc');
  arcs.forEach(arc => {
    arc.classList.remove('drawn');
    const len = arc.getTotalLength();
    arc.style.strokeDasharray = len;
    arc.style.strokeDashoffset = len;
  });
  arcs.forEach((arc, i) => {
    setTimeout(() => {
      arc.style.transition = 'stroke-dashoffset 0.9s ease';
      arc.style.strokeDashoffset = 0;
    }, 800 + i * 800);
  });
}
```

**Step 4: Verify in browser**

Navigate to slide 8. Four flywheel nodes pop in with staggered animation. Then four arcs draw clockwise one by one, ~0.8s apart. Revisiting slide replays the animation.

**Step 5: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slide 08 flywheel SVG with animated arc drawing"
```

---

## Task 7: Slide 09 — Impact metrics with count-up

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Add CSS for impact slide**

Inside `<style>`, add:

```css
/* ── Slide 09: Impact metrics ────────────────────────────────── */
#slide-9 { align-items: flex-start; padding-top: 44px; }
.stat-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 20px; margin: 24px 0 20px; width: 100%; max-width: 880px;
}
.stat-card {
  background: var(--white); border: 1px solid var(--border);
  border-radius: 14px; padding: 28px 20px; text-align: center;
  box-shadow: 0 4px 16px rgba(107,45,139,0.08);
  border-top: 4px solid var(--purple-accent);
}
.stat-number {
  font-size: 3rem; font-weight: 800; color: var(--purple-dark);
  line-height: 1; margin-bottom: 8px;
}
.stat-role { font-size: 0.8rem; color: var(--text-mid); font-weight: 600; line-height: 1.35; }
.capacity-bar {
  max-width: 880px; width: 100%;
  background: var(--white); border: 1px solid var(--border);
  border-radius: 14px; padding: 20px 28px;
  display: flex; align-items: center; gap: 24px;
  box-shadow: 0 4px 16px rgba(107,45,139,0.08);
}
.capacity-bar .cap-label { font-size: 0.9rem; font-weight: 600; color: var(--purple-deep); }
.capacity-bar .cap-dots { display: flex; gap: 8px; align-items: center; }
.cap-dot {
  width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 700; color: white;
}
.cap-dot.original { background: var(--purple-dark); }
.cap-dot.bonus    { background: var(--purple-accent); }
.cap-arrow        { font-size: 1.2rem; color: var(--text-light); }
.cap-text { font-size: 0.85rem; color: var(--text-mid); flex: 1; }
.cap-footnote { font-size: 0.72rem; color: var(--text-light); margin-top: 8px; font-style: italic; }
```

**Step 2: Replace `#slide-9`**

```html
<div class="slide slide-light" id="slide-9">
  <div style="max-width:880px;width:100%">
    <div class="section-label a-fadein d1">Measured Impact</div>
    <h2 class="slide-headline a-fadeup d2" style="text-align:left">This Is Measurable Now — Not Theoretical</h2>

    <div class="stat-grid">
      <div class="stat-card a-popin d3">
        <div class="stat-number" data-target="90" data-suffix="%">0%</div>
        <div class="stat-role">Consulting &amp;<br>Architecture</div>
      </div>
      <div class="stat-card a-popin d4">
        <div class="stat-number" data-target="95" data-suffix="%">0%</div>
        <div class="stat-role">Business<br>Analysis</div>
      </div>
      <div class="stat-card a-popin d5">
        <div class="stat-number" data-target="75" data-suffix="%">0%</div>
        <div class="stat-role">Data<br>Engineering</div>
      </div>
      <div class="stat-card a-popin d6">
        <div class="stat-number" data-target="76" data-suffix="%" data-prefix="~">0%</div>
        <div class="stat-role">Total Project<br>Cost Reduction</div>
      </div>
    </div>

    <div class="capacity-bar a-fadeup d7">
      <div>
        <div class="cap-label">Same Team · More Projects</div>
        <div class="cap-text">The same team that previously completed <strong>1 engagement in 4 months</strong> can take on <strong>3× more</strong> comparable engagements in the same window.</div>
        <div class="cap-footnote">Based on hypothetical scenario using standard Lingaro blended rates. ~$105,000 → ~$25,000.</div>
      </div>
      <div class="cap-dots">
        <div class="cap-dot original">1×</div>
        <div class="cap-arrow">→</div>
        <div class="cap-dot bonus">3×</div>
        <div class="cap-dot bonus">+</div>
        <div class="cap-dot bonus">+</div>
      </div>
    </div>
  </div>
</div>
```

**Step 3: Implement `startCountUp()` in `<script>`**

Replace the stub `function startCountUp() {}` with:

```javascript
function startCountUp() {
  const statEls = document.querySelectorAll('#slide-9 .stat-number[data-target]');
  statEls.forEach((el, i) => {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const delay = 700 + i * 200; // stagger starts after cards pop in
    const duration = 1200;
    setTimeout(() => {
      const start = performance.now();
      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
        el.textContent = prefix + Math.round(eased * target) + suffix;
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }, delay);
  });
}
```

**Step 4: Verify in browser**

Navigate to slide 9. Four stat cards pop in. After a short delay each number counts up from 0 to its target (90%, 95%, 75%, ~76%) with eased animation. Capacity bar fades in below.

**Step 5: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slide 09 impact metrics with count-up animation"
```

---

## Task 8: Slide 10 — CTA and final polish

**Files:**
- Modify: `video/assets/whitepaper-presentation.html`

**Step 1: Add CSS for CTA slide**

Inside `<style>`, add:

```css
/* ── Slide 10: CTA ───────────────────────────────────────────── */
#slide-10 { align-items: center; text-align: center; }
.cta-quote {
  font-size: 2.2rem; font-weight: 700; color: var(--white);
  max-width: 700px; line-height: 1.25; margin: 16px 0 24px;
}
.cta-body {
  font-size: 1rem; color: rgba(255,255,255,0.7);
  max-width: 560px; line-height: 1.6; margin-bottom: 32px;
}
.cta-button {
  display: inline-block;
  background: var(--white); color: var(--purple-dark);
  border-radius: 32px; padding: 14px 36px;
  font-size: 0.95rem; font-weight: 700; text-decoration: none;
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  transition: transform 0.2s, box-shadow 0.2s;
}
.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 28px rgba(0,0,0,0.3);
}
.cta-footer {
  position: absolute; bottom: 72px;
  font-size: 0.7rem; color: rgba(255,255,255,0.3);
  letter-spacing: 0.08em; text-transform: uppercase;
}
/* Pulse animation for CTA button */
@keyframes pulse {
  0%, 100% { box-shadow: 0 4px 20px rgba(0,0,0,0.2); }
  50%       { box-shadow: 0 4px 30px rgba(155,89,182,0.5); }
}
.slide.active .cta-button { animation: pulse 2.5s ease-in-out 1.5s infinite; }
```

**Step 2: Replace `#slide-10`**

```html
<div class="slide slide-dark" id="slide-10">
  <div class="section-label a-fadein d1">Ready to Start?</div>
  <p class="cta-quote a-fadeup d2">"The era of starting from scratch is ending."</p>
  <p class="cta-body a-fadeup d3">
    For organisations willing to work with partners who have built the knowledge infrastructure to support a different delivery model, the advantage is already measurable — and it grows with every project.
  </p>
  <a class="cta-button a-popin d4" href="https://www.lingaro.com" target="_blank">
    Learn How LingAIrian &amp; D4I Can Help
  </a>
  <div class="cta-footer a-fadein d5">© 2026 Lingaro Group · lingaro.com</div>
</div>
```

**Step 3: Final polish — add these global tweaks inside `<style>`**

```css
/* Focus visible for accessibility */
button:focus-visible { outline: 2px solid var(--purple-mid); outline-offset: 2px; }

/* Prevent text selection during slide transitions */
.presentation { user-select: none; }

/* Smooth slide transition */
.slide { transition: opacity 0.3s ease; }
```

**Step 4: Verify the full deck end-to-end**

Open `video/assets/whitepaper-presentation.html` in browser and verify:

1. Slide 1 — Title: dots background, staggered text fade-in, "LINGARO" top-left ✓
2. Slide 2 — Problem: 3 cards build left-to-right, closing quote last ✓
3. Slide 3 — System: SVG nodes animate in columns left-to-right, arrows draw last ✓
4. Slide 4 — SDLC: 6 hexagons appear; clicking each shows correct detail panel; re-entering resets ✓
5. Slide 5 — Req + Design: two-column layout, left col before right col ✓
6. Slide 6 — Impl + Testing: same layout ✓
7. Slide 7 — Deploy + Maint: same layout ✓
8. Slide 8 — Flywheel: nodes pop in, arcs draw clockwise one by one ✓
9. Slide 9 — Impact: cards pop in, numbers count up to targets ✓
10. Slide 10 — CTA: quote fades up, button pulses after 1.5s ✓

Navigation: arrow keys and buttons work throughout. Counter shows correct slide number.

**Step 5: Commit**

```bash
git add video/assets/whitepaper-presentation.html
git commit -m "feat(presentation): add slide 10 CTA and apply final CSS polish"
```

---

## Verification checklist (final)

- [ ] All 10 slides display without console errors
- [ ] Navigation: left/right arrow keys, space, and on-screen buttons all work
- [ ] Slide counter increments/decrements correctly
- [ ] Revisiting any slide replays its entrance animations from scratch
- [ ] Slide 4: all 6 hexagon phases show correct D4I/Client/Agent/Output in detail panel
- [ ] Slide 8: flywheel arcs draw in correct clockwise sequence
- [ ] Slide 9: all 4 numbers count up from 0 on each visit
- [ ] File is fully self-contained (no external URLs except the CTA link)
- [ ] No layout overflow or text clipping at 1280×800 viewport
