/**
 * scan-wiki.js — Reads ~/research-wiki and generates nodes + edges
 *
 * Run: node scripts/scan-wiki.js
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join, resolve } from 'path';
import matter from 'gray-matter';

// ---- Config ----
const WIKI_ROOT = resolve('/home/socraticblock/research-wiki');
const CONCEPTS_DIR = join(WIKI_ROOT, 'wiki', 'concepts');
const OUTPUT_FILE = resolve('/home/socraticblock/constellation/src/data/graph.json');

// ---- Slugify ----
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ---- Extract [[wikilinks]] from markdown body ----
// Handles both [[Title]] and [[display text|Title]] (piped links)
function extractWikilinks(body) {
  const regex = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
  const links = [];
  let match;
  while ((match = regex.exec(body)) !== null) {
    links.push(match[1].trim());
  }
  return [...new Set(links)];
}

// ---- Main ----
function main() {
  const files = readdirSync(CONCEPTS_DIR).filter(f => f.endsWith('.md'));
  console.log(`Found ${files.length} concept files`);

  // Title → ID mapping (for resolving wikilinks)
  const titleToId = new Map();
  const nodes = [];
  const edges = [];

  // First pass: create all nodes (no edges yet — need title→id mapping first)
  for (const file of files) {
    const filePath = join(CONCEPTS_DIR, file);
    const raw = readFileSync(filePath, 'utf-8');
    const { data: fm, content: body } = matter(raw);

    const title = fm.title || file.replace('.md', '').replace(/-/g, ' ');
    const id = slugify(title);
    const wikilinks = extractWikilinks(body);

    titleToId.set(title, id);
    // Also map aliases (case-insensitive lookup)
    if (fm.aliases && Array.isArray(fm.aliases)) {
      for (const alias of fm.aliases) {
        titleToId.set(alias.toLowerCase(), id);
      }
    }
    // Also map the lowercased title
    titleToId.set(title.toLowerCase(), id);

    // Determine primary category from MOC
    const category = fm.tags?.[0] || 'default';

    nodes.push({
      id,
      title,
      type: 'concept',
      summary: fm.summary || '',
      content: body,
      depth: 'studied', // default — will be updated by Herme's session history later
      category,
      tags: fm.tags || [],
      createdAt: fm.createdAt || new Date().toISOString(),
      updatedAt: fm.updatedAt || new Date().toISOString(),
      firstEncounteredAt: fm.createdAt,
      lastTouchedAt: fm.updatedAt || fm.createdAt,
      sources: fm.sources || [],
      wikilinks, // raw wikilink titles for now
      backlinks: [],
      aliases: fm.aliases || [],
    });

    console.log(`  + ${id} (${wikilinks.length} wikilinks)`);
  }

  // Second pass: resolve wikilinks to IDs, create edges
  for (const node of nodes) {
    for (const linkTitle of node.wikilinks) {
      const targetId = titleToId.get(linkTitle.toLowerCase());
      if (!targetId) {
        console.warn(`  ! Unknown wikilink target: "${linkTitle}" (from ${node.id})`);
        continue;
      }
      if (targetId === node.id) continue; // skip self-links

      const edgeId = `${node.id}--related-->${targetId}`;
      edges.push({
        id: edgeId,
        from: node.id,
        to: targetId,
        type: 'related',
        weight: 1,
        source: 'wikilink',
        label: 'related',
      });

      // Add backlink to target
      const target = nodes.find(n => n.id === targetId);
      if (target && !target.backlinks.includes(node.id)) {
        target.backlinks.push(node.id);
      }
    }
  }

  // Compute stats
  const categories = {};
  const depthDistribution = { encountered: 0, studied: 0, applied: 0, mastered: 0, taught: 0 };
  for (const node of nodes) {
    categories[node.category] = (categories[node.category] || 0) + 1;
    depthDistribution[node.depth] = (depthDistribution[node.depth] || 0) + 1;
  }

  const graphData = {
    version: '1.0',
    generatedAt: new Date().toISOString(),
    nodes,
    edges,
    stats: {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      categories,
      depthDistribution,
    },
  };

  writeFileSync(OUTPUT_FILE, JSON.stringify(graphData, null, 2));
  console.log(`\nGraph written to ${OUTPUT_FILE}`);
  console.log(`  Nodes: ${nodes.length}`);
  console.log(`  Edges: ${edges.length}`);
  console.log(`  Categories: ${Object.keys(categories).length}`);
}

try {
  main();
} catch (err) {
  console.error('Error:', err);
  process.exit(1);
}
