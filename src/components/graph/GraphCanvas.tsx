/**
 * GraphCanvas — Interactive force-directed graph visualization
 *
 * Uses react-force-graph-2d with custom canvas rendering for labels.
 */
import { useRef, useCallback, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import type { ForceGraphMethods } from 'react-force-graph-2d';
import { useGraphStore, useFilteredNodes } from '@/lib/store';
import { getCategoryColor, DEPTH_SIZES } from '@/lib/types';
import type { WikiNode } from '@/lib/types';

interface GraphNode extends WikiNode {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number;
  fy?: number;
}

interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  id: string;
  type: string;
  weight: number;
}

export function GraphCanvas() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graphRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const {
    graphData,
    selectedNodeId,
    hoveredNodeId,
    selectNode,
    hoverNode,
  } = useGraphStore();

  const filteredNodes = useFilteredNodes();
  const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));

  // Update dimensions on resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Build graph data for react-force-graph
  const fgData = graphData
    ? {
        nodes: graphData.nodes as GraphNode[],
        links: graphData.edges.map((e) => ({
          ...e,
          source: e.from,
          target: e.to,
        })) as GraphLink[],
      }
    : { nodes: [] as GraphNode[], links: [] as GraphLink[] };

  // Node color
  const getNodeColor = useCallback(
    (node: GraphNode) => {
      const base = getCategoryColor(node.category);
      if (filteredNodeIds.size > 0 && !filteredNodeIds.has(node.id)) {
        return 'rgba(100,100,100,0.15)';
      }
      if (node.id === hoveredNodeId || node.id === selectedNodeId) {
        return base;
      }
      return base + 'CC';
    },
    [hoveredNodeId, selectedNodeId, filteredNodeIds]
  );

  // Node size
  const getNodeSize = useCallback(
    (node: GraphNode) => {
      if (filteredNodeIds.size > 0 && !filteredNodeIds.has(node.id)) return 3;
      return DEPTH_SIZES[node.depth as keyof typeof DEPTH_SIZES] ?? 14;
    },
    [filteredNodeIds]
  );

  // Custom canvas rendering
  const paintNode = useCallback(
    (node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const size = getNodeSize(node);
      const color = getNodeColor(node);
      const x = node.x ?? 0;
      const y = node.y ?? 0;
      const isSelected = node.id === selectedNodeId;
      const isHovered = node.id === hoveredNodeId;
      const isFiltered = filteredNodeIds.size > 0 && filteredNodeIds.has(node.id);

      // Glow
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, size + 8, 0, 2 * Math.PI);
        ctx.fillStyle = color.replace(/[^,]+(?=\))/, '0.15');
        ctx.fill();
      }

      // Circle
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      // Selected border
      if (isSelected) {
        ctx.strokeStyle = '#E8E4DC';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Label
      if (isFiltered || filteredNodeIds.size === 0) {
        const label = node.title;
        const fontSize = Math.max(9, 11 / globalScale);
        ctx.font = `${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = isHovered || isSelected ? '#E8E4DC' : '#6B7280';
        ctx.fillText(label, x, y + size + 4);
      }
    },
    [getNodeColor, getNodeSize, selectedNodeId, hoveredNodeId, filteredNodeIds]
  );

  // Link color
  const getLinkColor = useCallback(
    (link: GraphLink) => {
      const sourceId = typeof link.source === 'object' ? (link.source as GraphNode).id : link.source;
      const targetId = typeof link.target === 'object' ? (link.target as GraphNode).id : link.target;
      if (hoveredNodeId && sourceId !== hoveredNodeId && targetId !== hoveredNodeId) {
        return 'rgba(124,111,255,0.06)';
      }
      if (hoveredNodeId && (sourceId === hoveredNodeId || targetId === hoveredNodeId)) {
        return 'rgba(124,111,255,0.6)';
      }
      return 'rgba(124,111,255,0.15)';
    },
    [hoveredNodeId]
  );

  // Center on selected node
  useEffect(() => {
    if (!selectedNodeId || !graphRef.current) return;
    const node = graphData?.nodes.find((n) => n.id === selectedNodeId) as GraphNode | undefined;
    if (node?.x !== undefined && node?.y !== undefined) {
      graphRef.current.centerAt(node.x, node.y, 400);
      graphRef.current.zoom(2, 400);
    }
  }, [selectedNodeId, graphData]);

  if (!graphData) return null;

  return (
    <div ref={containerRef} className="w-full h-full">
      <ForceGraph2D
        ref={graphRef}
        graphData={fgData}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="#0B0D13"
        nodeCanvasObject={paintNode}
        nodePointerAreaPaint={(node, color, ctx) => {
          const n = node as GraphNode;
          const size = getNodeSize(n);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(n.x ?? 0, n.y ?? 0, size + 5, 0, 2 * Math.PI);
          ctx.fill();
        }}
        linkColor={getLinkColor}
        linkWidth={1.5}
        enableNodeDrag={true}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        minZoom={0.3}
        maxZoom={8}
        onNodeClick={(node) => {
          selectNode((node as GraphNode).id);
        }}
        onNodeHover={(node) => {
          hoverNode(node ? (node as GraphNode).id : null);
          document.body.style.cursor = node ? 'pointer' : 'default';
        }}
        onBackgroundClick={() => {
          selectNode(null);
        }}
        cooldownTicks={200}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
      />
    </div>
  );
}
