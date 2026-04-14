/**
 * StatsBar — Shows node/edge counts at a glance
 */
import type { GraphData } from '@/lib/types';

interface StatsBarProps {
  stats: GraphData['stats'];
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="flex items-center gap-4 text-xs font-ui text-text-dim">
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-accent" />
        <span>{stats.totalNodes} concepts</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-accent/50" />
        <span>{stats.totalEdges} connections</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-gold" />
        <span>{Object.keys(stats.categories).length} categories</span>
      </div>
    </div>
  );
}
