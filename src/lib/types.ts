/**
 * Shared TypeScript types for Constellation
 * Used by both the data pipeline (Node.js) and the React app
 */

export type NodeType = 'concept' | 'skill' | 'paper' | 'project' | 'source';

export type MasteryDepth =
  | 'encountered'   // heard of it
  | 'studied'       // read about it
  | 'applied'       // used it in a project
  | 'mastered'     // deep expertise
  | 'taught';      // taught others, wrote about it

export type EdgeType =
  | 'prerequisite'
  | 'part-of'
  | 'related'
  | 'extends'
  | 'contrasts-with'
  | 'uses'
  | 'succeeded-by';

export type EdgeSource =
  | 'wikilink'
  | 'skill-dependency'
  | 'session-co-occurrence'
  | 'manual'
  | 'gap-analysis';

export interface WikiNode {
  id: string;
  title: string;
  type: NodeType;
  summary: string;
  content: string;
  depth: MasteryDepth;
  category: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  firstEncounteredAt?: string;
  lastTouchedAt?: string;
  sources: string[];
  wikilinks: string[];   // outgoing edges — node IDs this links to
  backlinks: string[];    // incoming edges — node IDs that link to this
  aliases: string[];
}

export interface WikiEdge {
  id: string;
  from: string;
  to: string;
  type: EdgeType;
  weight: number;
  source: EdgeSource;
  label?: string;
}

export interface GraphData {
  version: string;
  generatedAt: string;
  nodes: WikiNode[];
  edges: WikiEdge[];
  stats: {
    totalNodes: number;
    totalEdges: number;
    categories: Record<string, number>;
    depthDistribution: Record<MasteryDepth, number>;
  };
}

/** Map from category name → hex color */
export const CATEGORY_COLORS: Record<string, string> = {
  'deep-learning': '#7C6FFF',
  'frontend': '#4ADE80',
  'devops': '#F97316',
  'architecture': '#38BDF8',
  'mlops': '#EC4899',
  'security': '#EF4444',
  'data-science': '#FBBF24',
  'agents': '#22D3EE',
  'research': '#A78BFA',
  'attention': '#7C6FFF',
  'neural-networks': '#7C6FFF',
  'NLP': '#7C6FFF',
  'natural-language-processing': '#7C6FFF',
  'machine-learning': '#EC4899',
  'physics-informed-ml': '#22D3EE',
  'ai-safety': '#EF4444',
  'ai-security': '#EF4444',
  'calibration': '#FBBF24',
  'default': '#6B7280',
};

export function getCategoryColor(category: string): string {
  // Check exact match first
  if (CATEGORY_COLORS[category]) return CATEGORY_COLORS[category];
  // Check if category contains a known key
  for (const [key, color] of Object.entries(CATEGORY_COLORS)) {
    if (key !== 'default' && category.includes(key)) return color;
  }
  return CATEGORY_COLORS.default;
}

export const DEPTH_SIZES: Record<MasteryDepth, number> = {
  encountered: 8,
  studied: 14,
  applied: 20,
  mastered: 28,
  taught: 36,
};

export const DEPTH_ORDER: MasteryDepth[] = [
  'encountered',
  'studied',
  'applied',
  'mastered',
  'taught',
];
