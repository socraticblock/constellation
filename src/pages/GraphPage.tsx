/**
 * GraphPage — Main page: graph + search + node panel
 */
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GraphCanvas } from '@/components/graph/GraphCanvas';
import { NodeDetailPanel } from '@/components/panel/NodeDetailPanel';
import { SearchBar } from '@/components/shared/SearchBar';
import { StatsBar } from '@/components/shared/StatsBar';
import { useGraphStore } from '@/lib/store';

export function GraphPage() {
  const [searchParams] = useSearchParams();
  const { graphData, loading, error, loadGraph, selectedNodeId, selectNode } = useGraphStore();
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    loadGraph();
  }, [loadGraph]);

  // Handle ?node= query param
  useEffect(() => {
    const nodeParam = searchParams.get('node');
    if (nodeParam && graphData) {
      selectNode(nodeParam);
      setPanelOpen(true);
    }
  }, [searchParams, graphData, selectNode]);

  // Open panel when node is selected
  useEffect(() => {
    if (selectedNodeId) {
      setPanelOpen(true);
    }
  }, [selectedNodeId]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-void">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-ui text-text-secondary">Loading constellation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-void">
        <div className="text-center max-w-md p-8">
          <p className="text-error font-ui mb-2">Failed to load graph</p>
          <p className="text-text-secondary text-sm font-mono">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-void overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-elevated/50 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <StarIcon className="h-6 w-6 text-accent" />
            <h1 className="font-heading text-lg text-text-primary tracking-wider">
              Constellation
            </h1>
          </div>
          {graphData && (
            <StatsBar stats={graphData.stats} />
          )}
        </div>
        <SearchBar />
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Graph */}
        <div className="flex-1">
          <GraphCanvas />
        </div>

        {/* Node panel — slides in from right */}
        <AnimatePresence>
          {panelOpen && selectedNodeId && (
            <motion.div
              initial={{ x: 360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 360, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="absolute right-0 top-0 bottom-0 w-[360px] z-20"
            >
              <NodeDetailPanel
                nodeId={selectedNodeId}
                onClose={() => {
                  selectNode(null);
                  setPanelOpen(false);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hint */}
      {graphData && !selectedNodeId && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-text-dim text-xs font-ui">
          Click a node to explore · Drag to rearrange · Scroll to zoom
        </div>
      )}
    </div>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2L14.5 9H22L16 13.5L18.5 21L12 16.5L5.5 21L8 13.5L2 9H9.5L12 2Z" />
    </svg>
  );
}
