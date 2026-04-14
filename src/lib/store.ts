/**
 * Graph store — Zustand state for the constellation graph
 */
import { create } from 'zustand';
import type { WikiNode, GraphData } from './types';

interface GraphState {
  // Data
  graphData: GraphData | null;
  loading: boolean;
  error: string | null;

  // UI state
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  searchQuery: string;
  activeCategories: Set<string>;
  minDepth: number; // 0-4 index into DEPTH_ORDER

  // Actions
  loadGraph: () => Promise<void>;
  selectNode: (id: string | null) => void;
  hoverNode: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  toggleCategory: (cat: string) => void;
  setMinDepth: (d: number) => void;
  clearFilters: () => void;
}

export const useGraphStore = create<GraphState>((set, get) => ({
  // Initial state
  graphData: null,
  loading: false,
  error: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  searchQuery: '',
  activeCategories: new Set(),
  minDepth: 0,

  loadGraph: async () => {
    set({ loading: true, error: null });
    try {
      const data = await import('@/data/graph.json') as { default: GraphData };
      // Cast depth from string to MasteryDepth (JSON loses union type info)
      const typed: GraphData = {
        ...data.default,
        nodes: data.default.nodes.map((n) => ({ ...n, depth: n.depth as import('@/lib/types').MasteryDepth })),
      };
      set({ graphData: typed, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  selectNode: (id) => set({ selectedNodeId: id }),

  hoverNode: (id) => set({ hoveredNodeId: id }),

  setSearchQuery: (q) => set({ searchQuery: q }),

  toggleCategory: (cat) => {
    const { activeCategories } = get();
    const next = new Set(activeCategories);
    if (next.has(cat)) {
      next.delete(cat);
    } else {
      next.add(cat);
    }
    set({ activeCategories: next });
  },

  setMinDepth: (d) => set({ minDepth: d }),

  clearFilters: () => set({ searchQuery: '', activeCategories: new Set(), minDepth: 0 }),
}));

/** Derived: filtered nodes based on current filters */
export function useFilteredNodes(): WikiNode[] {
  const { graphData, searchQuery, activeCategories, minDepth } = useGraphStore();
  if (!graphData) return [];

  const DEPTH_ORDER = ['encountered', 'studied', 'applied', 'mastered', 'taught'] as const;

  return graphData.nodes.filter((node) => {
    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matches =
        node.title.toLowerCase().includes(q) ||
        node.summary.toLowerCase().includes(q) ||
        node.tags.some((t) => t.toLowerCase().includes(q));
      if (!matches) return false;
    }

    // Category filter
    if (activeCategories.size > 0 && !activeCategories.has(node.category)) {
      return false;
    }

    // Depth filter
    const depthIndex = DEPTH_ORDER.indexOf(node.depth);
    if (depthIndex < minDepth) return false;

    return true;
  });
}

/** Derived: get a node by id */
export function useNode(id: string | null): WikiNode | null {
  const { graphData } = useGraphStore();
  if (!graphData || !id) return null;
  return graphData.nodes.find((n) => n.id === id) ?? null;
}
