# Slide 3 — D3/Dagre Interactive Architecture Diagram

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the static SVG on slide 3 of the presentation with a D3 v7 + dagre rendered interactive diagram that supports click-to-highlight, animated flow, zoom/pan, and group boxes.

**Architecture:** The diagram data (nodes, edges, groups) is declared as a plain JS object. Dagre computes node positions; D3 renders SVG. The existing color tokens are reused. All JS is inline in the HTML — no build step, no external files beyond two CDN scripts.

**Target file:** `video/assets/whitepaper-presentation copy 2.html` (the working copy)

**Tech Stack:** D3 v7 (CDN), @dagrejs/dagre 1.x (CDN), vanilla JS, inline SVG in HTML

---

## Background

Slide 3 currently contains a hand-positioned SVG (`viewBox="0 0 855 620"`) with hardcoded `rect`/`text`/`path` elements for 4 column groups:

| Group | Color | Nodes |
|-------|-------|-------|
| Lingaro Data4Insights (d4i) | purple `#6B2D8B` | 6 items |
| Client | teal `#00695C` | 4 items |
| Specification | indigo `#3949AB` | 4 items |
| Backlog | blue `#0277BD` | 2 items |
| LingAIrian Agents | deep purple `#4A1D6A` | 6 agents + Tools & Integrations |
| Human in the Loop (HITL) | amber `#92400E`, dashed | Stakeholders + Data Engineers |
| Deliverables | green `#2E7D32` | 9 items |

Arrows:
- Solid purple: D4I → Agents, Client → Spec, Spec → Agents, Backlog → Agents, Agents → Deliverables
- Dashed amber (HITL): Stakeholders → Client, Stakeholders → Spec, Data Engineers → Agents, Data Engineers → Deliverables

---

## Task 1: Add CDN scripts and wrapper element

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html`

**Step 1: Find the `<head>` closing tag and add CDN scripts before it**

Insert before `</head>`:

```html
<!-- D3 + dagre for slide 3 interactive diagram -->
<script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@dagrejs/dagre@1.1.4/dist/dagre.min.js"></script>
```

**Step 2: Find the `<div class="arch-container ...">` in slide 3 and replace it**

Locate in slide 3 (around line 479):
```html
<div class="arch-container a-fadein d3" style="max-width:960px">
  <svg class="arch-svg" viewBox="0 0 855 620" xmlns="http://www.w3.org/2000/svg">
    ... (entire SVG content, ~165 lines) ...
  </svg>
</div>
```

Replace with:
```html
<div id="s3-diagram-wrap" class="a-fadein d3" style="width:100%;max-width:960px;position:relative">
  <svg id="s3-diagram" style="width:100%;height:auto;display:block;overflow:visible"></svg>
  <div id="s3-controls" style="position:absolute;top:8px;right:8px;display:flex;gap:6px">
    <button id="s3-play-btn" style="font-size:11px;padding:4px 10px;background:var(--purple-dark);color:white;border:none;border-radius:4px;cursor:pointer">▶ Play Flow</button>
    <button id="s3-reset-btn" style="font-size:11px;padding:4px 10px;background:rgba(107,45,139,0.15);color:var(--purple-dark);border:1px solid var(--purple-accent);border-radius:4px;cursor:pointer">Reset</button>
  </div>
</div>
```

**Step 3: Verify in browser** — slide 3 should show an empty area with two buttons (diagram not yet rendered). Open the file locally in Chrome.

---

## Task 2: Add graph data definition (JS)

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html` — add `<script>` block before `</body>`

**Step 1: Add graph data as a const just before `</body>`**

```html
<script>
/* ── Slide 3 diagram data ──────────────────────────────────────────── */
const S3_GROUPS = [
  { id: 'g-d4i',   label: 'Lingaro Data4Insights', fill: 'rgba(107,45,139,0.08)', stroke: 'rgba(107,45,139,0.25)', textFill: '#6B2D8B' },
  { id: 'g-client',label: 'Client',                fill: 'rgba(0,105,92,0.07)',   stroke: 'rgba(0,105,92,0.25)',   textFill: '#00695C' },
  { id: 'g-spec',  label: 'Specification',         fill: 'rgba(63,81,181,0.09)',  stroke: 'rgba(63,81,181,0.30)',  textFill: '#283593' },
  { id: 'g-backlog',label: 'Backlog',              fill: 'rgba(2,119,189,0.09)',  stroke: 'rgba(2,119,189,0.30)',  textFill: '#01579B' },
  { id: 'g-agents',label: 'LingAIrian Agents',     fill: 'rgba(74,29,106,0.12)', stroke: 'rgba(74,29,106,0.35)',  textFill: '#3A1255' },
  { id: 'g-tools', label: 'Tools & Integrations',  fill: 'rgba(74,29,106,0.08)', stroke: 'rgba(74,29,106,0.28)',  textFill: '#3A1255' },
  { id: 'g-hitl',  label: 'Human in the Loop',     fill: 'rgba(180,83,9,0.08)',  stroke: 'rgba(180,83,9,0.42)',   textFill: '#78350F', dashed: true },
  { id: 'g-out',   label: 'Deliverables',          fill: 'rgba(27,94,32,0.07)',  stroke: 'rgba(27,94,32,0.25)',   textFill: '#1B5E20' },
];

const S3_NODES = [
  // Data4Insights
  { id: 'n-src-cat',    label: 'Source Catalog',            group: 'g-d4i',    col: 0, nodeFill: '#9B59B6' },
  { id: 'n-kpi-glos',   label: 'Use Case Glossary & KPIs',  group: 'g-d4i',    col: 0, nodeFill: '#9B59B6' },
  { id: 'n-cdm',        label: 'Common Data Models',        group: 'g-d4i',    col: 0, nodeFill: '#9B59B6' },
  { id: 'n-sttm',       label: 'Source-to-Target Mappings', group: 'g-d4i',    col: 0, nodeFill: '#9B59B6' },
  { id: 'n-pipe-tmpl',  label: 'Pipeline Templates (B/S/G)',group: 'g-d4i',    col: 0, nodeFill: '#9B59B6' },
  { id: 'n-viz-tmpl',   label: 'Visualization Templates',   group: 'g-d4i',    col: 0, nodeFill: '#9B59B6' },
  // Client
  { id: 'n-src-sys',    label: 'Source Systems & Schemas',  group: 'g-client', col: 0, nodeFill: '#00695C' },
  { id: 'n-brd',        label: 'Business Requirements Docs',group: 'g-client', col: 0, nodeFill: '#00695C' },
  { id: 'n-biz-rules',  label: 'Business Rules',            group: 'g-client', col: 0, nodeFill: '#00695C' },
  { id: 'n-target-env', label: 'Target Environment',        group: 'g-client', col: 0, nodeFill: '#00695C' },
  // Specification
  { id: 'n-data-mod',   label: 'Data Models',               group: 'g-spec',   col: 1, nodeFill: '#3949AB' },
  { id: 'n-data-pipe',  label: 'Data Pipelines',            group: 'g-spec',   col: 1, nodeFill: '#3949AB' },
  { id: 'n-dq-rules',   label: 'Data Quality Rules',        group: 'g-spec',   col: 1, nodeFill: '#3949AB' },
  { id: 'n-metrics',    label: 'Metrics Definitions',       group: 'g-spec',   col: 1, nodeFill: '#3949AB' },
  // Backlog
  { id: 'n-user-stories',label: 'User Stories',             group: 'g-backlog',col: 1, nodeFill: '#0277BD' },
  { id: 'n-tasks',      label: 'Tasks',                     group: 'g-backlog',col: 1, nodeFill: '#0277BD' },
  // Agents
  { id: 'n-ba-agent',   label: 'Business Analyst Agent',    group: 'g-agents', col: 2, nodeFill: '#4A1D6A' },
  { id: 'n-arch-agent', label: 'Architect Agent',           group: 'g-agents', col: 2, nodeFill: '#4A1D6A' },
  { id: 'n-de-agent',   label: 'Data Engineer Agent',       group: 'g-agents', col: 2, nodeFill: '#4A1D6A' },
  { id: 'n-test-agent', label: 'Testing Agent',             group: 'g-agents', col: 2, nodeFill: '#4A1D6A' },
  { id: 'n-deploy-agent',label:'Deployment Agent',          group: 'g-agents', col: 2, nodeFill: '#4A1D6A' },
  { id: 'n-maint-agent',label: 'Maintenance Agent',         group: 'g-agents', col: 2, nodeFill: '#4A1D6A' },
  // Tools
  { id: 'n-claude',     label: 'Claude Code',               group: 'g-tools',  col: 2, nodeFill: '#4A1D6A' },
  { id: 'n-plugins',    label: 'Agents & Skills',           group: 'g-tools',  col: 2, nodeFill: '#4A1D6A' },
  // HITL
  { id: 'n-stakeholders',label:'Stakeholders',              group: 'g-hitl',   col: 0, nodeFill: '#92400E' },
  { id: 'n-de-humans',  label: 'Data Engineers',            group: 'g-hitl',   col: 1, nodeFill: '#92400E' },
  // Deliverables
  { id: 'n-stories-out',label: 'User Stories & KPI Specs',  group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
  { id: 'n-arch-out',   label: 'Data Models & Architecture',group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
  { id: 'n-pipelines-out',label:'PySpark Pipelines (B/S/G)',group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
  { id: 'n-tests-out',  label: 'Test Suites & Quality Checks',group:'g-out',   col: 3, nodeFill: '#2E7D32' },
  { id: 'n-iac-out',    label: 'IaC Configs & Deployment Plan',group:'g-out',  col: 3, nodeFill: '#2E7D32' },
  { id: 'n-alerts-out', label: 'Alerts & Optimizations',    group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
  { id: 'n-dbt-out',    label: 'DBT Models (B/S/G)',        group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
  { id: 'n-bi-out',     label: 'BI Semantic Models',        group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
  { id: 'n-agents-out', label: 'Data Agents',               group: 'g-out',    col: 3, nodeFill: '#2E7D32' },
];

// Edges: { id, from, to, hitl: bool }
// Main flow = solid purple; hitl = dashed amber
const S3_EDGES = [
  // Main flow
  { id: 'e-d4i-agents',   from: 'g-d4i',    to: 'g-agents', label: 'knowledge', hitl: false },
  { id: 'e-client-spec',  from: 'g-client', to: 'g-spec',   label: 'requirements', hitl: false },
  { id: 'e-spec-agents',  from: 'g-spec',   to: 'g-agents', label: 'spec drives', hitl: false },
  { id: 'e-backlog-agents',from:'g-backlog',to: 'g-agents', label: 'tasks drive', hitl: false },
  { id: 'e-agents-out',   from: 'g-agents', to: 'g-out',    label: 'produces',  hitl: false },
  { id: 'e-tools-agents', from: 'g-tools',  to: 'g-agents', label: 'powered by', hitl: false },
  // HITL feedback loops
  { id: 'e-hitl-client',  from: 'g-hitl',   to: 'g-client', label: 'review reqs', hitl: true },
  { id: 'e-hitl-spec',    from: 'g-hitl',   to: 'g-spec',   label: 'validate spec', hitl: true },
  { id: 'e-hitl-agents',  from: 'g-hitl',   to: 'g-agents', label: 'feedback',  hitl: true },
  { id: 'e-hitl-out',     from: 'g-hitl',   to: 'g-out',    label: 'review output', hitl: true },
];
</script>
```

**Step 2: Verify data is accessible** — open browser DevTools console and type `S3_NODES.length`. Should return `34`.

---

## Task 3: Build the dagre layout engine

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html` — append to the script block from Task 2

**Context:** Dagre operates on a `graphlib.Graph`. We'll create one graph where each *group* is a node (dagre cluster), and edges connect groups. Dagre will give us `(x, y)` for each group; we then manually stack the individual nodes inside each group box.

**Step 1: Append dagre layout function to the script block**

```js
function buildDagreLayout() {
  const g = new dagre.graphlib.Graph({ compound: true });
  g.setGraph({
    rankdir: 'LR',         // left-to-right columns
    ranksep: 60,           // gap between columns
    nodesep: 18,           // gap between nodes in same rank
    marginx: 20,
    marginy: 20,
  });
  g.setDefaultEdgeLabel(() => ({}));

  // Add group nodes (clusters)
  // Width = 160, height = computed per group node count
  const NODE_W = 158, NODE_H = 28, NODE_GAP = 6, GRP_PAD = 32;

  S3_GROUPS.forEach(grp => {
    const members = S3_NODES.filter(n => n.group === grp.id);
    const h = members.length * (NODE_H + NODE_GAP) + GRP_PAD * 2;
    g.setNode(grp.id, { label: grp.label, width: NODE_W + 16, height: Math.max(h, 60), clusterLabelPos: 'top' });
  });

  // Rank constraints: pin groups to their column via a dummy rank
  // dagre doesn't expose explicit rank constraints via API,
  // so we chain a hidden dummy node per column rank instead.
  // Approach: add rank-pinning edges via a virtual "col" node
  const cols = {};
  S3_NODES.forEach(n => { cols[n.col] = cols[n.col] || []; if (!cols[n.col].includes(n.group)) cols[n.col].push(n.group); });

  // Add real edges
  S3_EDGES.forEach(e => {
    g.setEdge(e.from, e.to, { label: e.label });
  });

  dagre.layout(g);
  return { g, NODE_W, NODE_H, NODE_GAP, GRP_PAD };
}
```

**Step 2: Test layout runs** — in DevTools console run `buildDagreLayout()`. It should return an object without throwing. Check `buildDagreLayout().g.node('g-d4i')` returns `{x, y, width, height, ...}`.

---

## Task 4: Render groups and nodes with D3

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html` — append to script block

**Step 1: Append the render function**

```js
function renderS3Diagram() {
  const wrap = document.getElementById('s3-diagram-wrap');
  if (!wrap) return;
  const { g, NODE_W, NODE_H, NODE_GAP, GRP_PAD } = buildDagreLayout();

  // Compute SVG dimensions from dagre graph
  const gGraph = g.graph();
  const svgW = gGraph.width + 40;
  const svgH = gGraph.height + 40;

  const svg = d3.select('#s3-diagram')
    .attr('viewBox', `0 0 ${svgW} ${svgH}`)
    .attr('preserveAspectRatio', 'xMidYMid meet');

  svg.selectAll('*').remove(); // clear on re-render

  // Arrow markers
  const defs = svg.append('defs');
  defs.append('marker')
    .attr('id', 's3d-arr').attr('markerWidth', 8).attr('markerHeight', 8)
    .attr('refX', 7).attr('refY', 3).attr('orient', 'auto')
    .append('path').attr('d', 'M0,0 L0,6 L8,3 z')
    .attr('fill', 'rgba(107,45,139,0.55)');
  defs.append('marker')
    .attr('id', 's3d-arr-hitl').attr('markerWidth', 8).attr('markerHeight', 8)
    .attr('refX', 7).attr('refY', 3).attr('orient', 'auto')
    .append('path').attr('d', 'M0,0 L0,6 L8,3 z')
    .attr('fill', 'rgba(180,83,9,0.55)');

  // Zoom container
  const root = svg.append('g').attr('class', 's3-root');
  svg.call(d3.zoom().scaleExtent([0.5, 2]).on('zoom', (e) => {
    root.attr('transform', e.transform);
  }));

  // Draw groups (background rects + labels)
  S3_GROUPS.forEach(grp => {
    const gNode = g.node(grp.id);
    if (!gNode) return;
    const x = gNode.x - gNode.width / 2 + 20;
    const y = gNode.y - gNode.height / 2 + 20;
    const w = gNode.width;
    const h = gNode.height;

    const grpEl = root.append('g')
      .attr('class', `s3-group s3-group-${grp.id}`)
      .attr('data-group', grp.id)
      .style('cursor', 'pointer');

    grpEl.append('rect')
      .attr('x', x).attr('y', y).attr('width', w).attr('height', h)
      .attr('rx', 10)
      .attr('fill', grp.fill)
      .attr('stroke', grp.stroke)
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', grp.dashed ? '5 3' : null);

    grpEl.append('text')
      .attr('x', x + w / 2).attr('y', y + 16)
      .attr('text-anchor', 'middle')
      .attr('font-family', 'var(--font)')
      .attr('font-size', '10px').attr('font-weight', '700')
      .attr('fill', grp.textFill)
      .text(grp.label);

    // Draw member nodes inside group
    const members = S3_NODES.filter(n => n.group === grp.id);
    members.forEach((node, i) => {
      const nx = x + 8;
      const ny = y + GRP_PAD + i * (NODE_H + NODE_GAP);

      const nodeEl = root.append('g')
        .attr('class', `s3-node s3-node-${node.id}`)
        .attr('data-id', node.id)
        .attr('data-group', grp.id)
        .style('cursor', 'pointer');

      nodeEl.append('rect')
        .attr('x', nx).attr('y', ny).attr('width', NODE_W).attr('height', NODE_H)
        .attr('rx', 5)
        .attr('fill', node.nodeFill)
        .attr('class', 's3-node-rect');

      nodeEl.append('text')
        .attr('x', nx + NODE_W / 2).attr('y', ny + NODE_H / 2 + 4)
        .attr('text-anchor', 'middle')
        .attr('font-family', 'var(--font)')
        .attr('font-size', '9px').attr('fill', 'white').attr('font-weight', '500')
        .text(node.label);
    });
  });

  // Draw edges between group centres
  S3_EDGES.forEach(edge => {
    const eData = g.edge(edge.from, edge.to);
    if (!eData || !eData.points) return;
    const pts = eData.points.map(p => [p.x + 20, p.y + 20]);
    const line = d3.line().curve(d3.curveCatmullRom)(pts);

    root.append('path')
      .attr('class', `s3-edge s3-edge-${edge.id}`)
      .attr('data-from', edge.from).attr('data-to', edge.to)
      .attr('d', line)
      .attr('fill', 'none')
      .attr('stroke', edge.hitl ? 'rgba(180,83,9,0.50)' : 'rgba(107,45,139,0.45)')
      .attr('stroke-width', edge.hitl ? 1.5 : 2)
      .attr('stroke-dasharray', edge.hitl ? '5 3' : null)
      .attr('marker-end', edge.hitl ? 'url(#s3d-arr-hitl)' : 'url(#s3d-arr)');
  });
}
```

**Step 2: Wire render to slide activation** — append to script block:

```js
// Render when slide 3 becomes active
const s3Observer = new MutationObserver(() => {
  const slide3 = document.getElementById('slide-3');
  if (slide3 && slide3.classList.contains('active')) {
    renderS3Diagram();
    s3Observer.disconnect();
  }
});
document.addEventListener('DOMContentLoaded', () => {
  const slide3 = document.getElementById('slide-3');
  if (slide3) {
    if (slide3.classList.contains('active')) {
      renderS3Diagram();
    } else {
      s3Observer.observe(slide3, { attributes: true, attributeFilter: ['class'] });
    }
  }
});
```

**Step 3: Verify in browser** — navigate to slide 3. The diagram should render with group boxes and nodes. Check DevTools console for errors. If dagre layout produces overlapping groups, adjust `ranksep`/`nodesep` in `buildDagreLayout()`.

---

## Task 5: Add hover & click-to-highlight interactivity

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html` — append to script block

**Step 1: Add hover and click handlers after the `renderS3Diagram` function**

```js
function attachS3Interactions() {
  const svg = d3.select('#s3-diagram');

  // Hover glow on nodes
  svg.selectAll('.s3-node')
    .on('mouseenter', function() {
      d3.select(this).select('.s3-node-rect')
        .attr('filter', 'drop-shadow(0 0 6px rgba(255,255,255,0.6))');
    })
    .on('mouseleave', function() {
      d3.select(this).select('.s3-node-rect')
        .attr('filter', null);
    });

  // Click group to highlight connected edges
  svg.selectAll('.s3-group')
    .on('click', function(event) {
      event.stopPropagation();
      const groupId = d3.select(this).attr('data-group');
      highlightGroup(groupId);
    });

  // Click SVG background to reset highlight
  svg.on('click', resetHighlight);
}

function highlightGroup(groupId) {
  const svg = d3.select('#s3-diagram');

  // Dim everything
  svg.selectAll('.s3-group').style('opacity', 0.2);
  svg.selectAll('.s3-edge').style('opacity', 0.1);

  // Highlight the clicked group
  svg.select(`.s3-group-${groupId}`).style('opacity', 1);

  // Find connected edges and their other endpoints
  const connected = new Set([groupId]);
  S3_EDGES.forEach(e => {
    if (e.from === groupId || e.to === groupId) {
      connected.add(e.from);
      connected.add(e.to);
      svg.select(`.s3-edge-${e.id}`)
        .style('opacity', 1)
        .attr('stroke-width', e.hitl ? 2 : 3);
    }
  });

  connected.forEach(id => {
    svg.select(`.s3-group-${id}`).style('opacity', 1);
  });
}

function resetHighlight() {
  const svg = d3.select('#s3-diagram');
  svg.selectAll('.s3-group').style('opacity', 1);
  svg.selectAll('.s3-edge').style('opacity', 1)
    .each(function() {
      const el = d3.select(this);
      const isHitl = el.attr('class').includes('hitl') || S3_EDGES.find(e => `s3-edge-${e.id}` === el.attr('class').split(' ')[1] && e.hitl);
      el.attr('stroke-width', null); // reset to stylesheet default
    });
  // Simpler reset:
  S3_EDGES.forEach(e => {
    d3.select(`.s3-edge-${e.id}`).attr('stroke-width', e.hitl ? 1.5 : 2);
  });
}
```

**Step 2: Call `attachS3Interactions()` at end of `renderS3Diagram()`** — add this line as the last line inside the `renderS3Diagram` function body:

```js
attachS3Interactions();
```

**Step 3: Verify** — clicking on the "LingAIrian Agents" group should dim unrelated groups and highlight only the connected edges and groups. Clicking the SVG background resets.

---

## Task 6: Add "Play Flow" particle animation

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html` — append to script block

**Context:** Animates a glowing dot traveling along each main-flow edge sequentially. Uses `requestAnimationFrame` + SVG `getPointAtLength`.

**Step 1: Append particle animation function**

```js
let s3PlayAnimation = null;

function playS3Flow() {
  const svg = document.getElementById('s3-diagram');
  if (!svg || s3PlayAnimation) return;

  // Only animate main flow edges (non-hitl), in order
  const flowOrder = ['e-d4i-agents', 'e-client-spec', 'e-spec-agents', 'e-backlog-agents', 'e-agents-out'];
  let edgeIdx = 0;

  function animateEdge(edgeId) {
    if (edgeIdx >= flowOrder.length) { s3PlayAnimation = null; return; }
    const path = svg.querySelector(`.s3-edge-${edgeId}`);
    if (!path) { edgeIdx++; animateEdge(flowOrder[edgeIdx]); return; }

    const totalLen = path.getTotalLength();
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '5');
    dot.setAttribute('fill', 'rgba(255,255,255,0.95)');
    dot.setAttribute('filter', 'drop-shadow(0 0 4px #fff)');
    path.parentNode.appendChild(dot);

    const duration = 900; // ms per edge
    const start = performance.now();

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const pt = path.getPointAtLength(t * totalLen);
      dot.setAttribute('cx', pt.x);
      dot.setAttribute('cy', pt.y);
      if (t < 1) {
        s3PlayAnimation = requestAnimationFrame(frame);
      } else {
        dot.remove();
        edgeIdx++;
        if (edgeIdx < flowOrder.length) {
          setTimeout(() => animateEdge(flowOrder[edgeIdx]), 150);
        } else {
          s3PlayAnimation = null;
        }
      }
    }
    s3PlayAnimation = requestAnimationFrame(frame);
  }

  animateEdge(flowOrder[0]);
}

function resetS3Flow() {
  if (s3PlayAnimation) { cancelAnimationFrame(s3PlayAnimation); s3PlayAnimation = null; }
  // Remove any stray dots
  document.querySelectorAll('#s3-diagram circle').forEach(c => c.remove());
  resetHighlight();
}

// Wire buttons
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('s3-play-btn')?.addEventListener('click', playS3Flow);
  document.getElementById('s3-reset-btn')?.addEventListener('click', resetS3Flow);
});
```

**Step 2: Verify** — click "▶ Play Flow". A white glowing dot should travel along each main arrow (D4I→Agents, Client→Spec, Spec→Agents, Backlog→Agents, Agents→Deliverables) one after another. "Reset" cancels and clears.

---

## Task 7: CSS polish — entry animation + button states

**Files:**
- Modify: `video/assets/whitepaper-presentation copy 2.html` — add CSS in `<style>` block

**Step 1: Find the `#slide-3 .arch-container { ... }` CSS block and add after it:**

```css
#s3-diagram-wrap { transition: opacity 0.4s; }
#s3-diagram .s3-group rect { transition: opacity 0.25s; }
#s3-diagram .s3-edge { transition: opacity 0.25s; }
#s3-controls button:hover { opacity: 0.85; }
#s3-controls button:active { transform: scale(0.97); }
```

**Step 2: Remove the old arch-svg styles** — the following CSS classes are no longer needed (the SVG they targeted is gone):

```
.arch-svg
.grp-d4i / .grp-client / .grp-spec / .grp-backlog / .grp-ling / .grp-out / .grp-hitl / .grp-backlog
.node-d4i / .node-client / .node-agent / .node-spec / .node-backlog / .node-hitl / .node-out
.grp-label / .grp-label-*
.node-text
.conn-arrow / .conn-arrow-head / .conn-arrow-hitl / .conn-arrow-head-hitl
.arch-svg .anim-node / .arch-svg .anim-arrow
```

Delete those CSS rules (they're dead code now).

**Step 3: Final visual check** — zoom in/out on the diagram, hover nodes, click group boxes, play the animation. Record a short screen capture to verify it looks video-worthy.

---

## Task 8: Commit

```bash
cd "/c/Users/piotr.palka/OneDrive - Lingaro Sp. z o. o/Documents/Workspace/lingaro/wella-edp-dbt-logistics"
git add "video/assets/whitepaper-presentation copy 2.html"
git commit -m "feat(slide3): replace static SVG with D3/dagre interactive diagram

- D3 v7 + dagre for automatic group layout
- Click-to-highlight connected groups and edges
- Play Flow particle animation along main pipeline arrows
- Zoom/pan via d3-zoom
- Preserves existing color tokens and group structure"
```

---

## Notes & Gotchas

- **Dagre rank constraints**: dagre `LR` rankdir naturally creates columns from edge topology, but the HITL group (which has edges going *back* to earlier columns) may get placed out of order. If the layout looks wrong, add `{ rank: 'same' }` constraints or set explicit `rank` on group nodes.
- **SVG foreignObject**: not used in this plan (too many cross-browser quirks). All text stays as SVG `<text>` elements.
- **Image icons**: the original SVG used `<image href="ai_agent_icon_lingaro.svg">` for agent nodes. These are omitted in this plan for simplicity — can be re-added as SVG `<image>` elements in each node group in Task 4 if desired.
- **File target**: all changes go to `whitepaper-presentation copy 2.html`. The original `whitepaper-presentation.html` is untouched.
