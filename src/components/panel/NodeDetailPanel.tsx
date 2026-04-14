/**
 * NodeDetailPanel — Side panel showing full node content
 */
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, ExternalLink, ArrowLeft } from 'lucide-react';
import { useNode, useGraphStore } from '@/lib/store';
import { getCategoryColor } from '@/lib/types';
import type { WikiNode } from '@/lib/types';
import { useNavigate } from 'react-router-dom';

interface NodeDetailPanelProps {
  nodeId: string;
  onClose: () => void;
}

export function NodeDetailPanel({ nodeId, onClose }: NodeDetailPanelProps) {
  const node = useNode(nodeId);
  const { graphData, selectNode } = useGraphStore();
  const navigate = useNavigate();

  if (!node) return null;

  const color = getCategoryColor(node.category);

  // Get connected nodes (backlinks + forward links)
  const connectedIds = [...node.backlinks, ...node.wikilinks];
  const connectedNodes = connectedIds
    .filter((id, i) => connectedIds.indexOf(id) === i) // dedupe
      .map((id) => graphData?.nodes.find((n: WikiNode) => n.id === id))
    .filter(Boolean);

  const handleBacklinkClick = (id: string) => {
    selectNode(id);
    navigate(`/node/${id}`);
  };

  return (
    <div className="h-full flex flex-col bg-surface border-l border-elevated overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-5 border-b border-elevated">
        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="inline-block px-2 py-0.5 rounded text-xs font-ui uppercase tracking-wider"
              style={{ backgroundColor: color + '20', color }}
            >
              {node.category}
            </span>
            <span className="text-xs font-ui text-text-dim uppercase tracking-wider">
              {node.type}
            </span>
          </div>
          <h2 className="font-heading text-xl text-text-primary leading-tight">{node.title}</h2>
          {node.summary && (
            <p className="mt-2 font-body text-sm text-text-secondary leading-relaxed">
              {node.summary}
            </p>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-elevated text-text-dim hover:text-text-primary transition-colors shrink-0"
          aria-label="Close panel"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Depth indicator */}
        <div className="px-5 py-3 border-b border-elevated">
          <DepthIndicator depth={node.depth} />
        </div>

        {/* Markdown content */}
        <div className="px-5 py-4 prose prose-sm max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // Style wikilinks as internal links
              a: ({ href, children }) => (
                <a
                  href={href}
                  className="text-accent hover:text-accent/80"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {children}
                  <ExternalLink className="inline h-3 w-3 ml-1" />
                </a>
              ),
              // Style code
              code: ({ children }) => (
                <code className="px-1.5 py-0.5 rounded bg-elevated text-sm font-mono text-gold">
                  {children}
                </code>
              ),
              // Style tables
              table: ({ children }) => (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">{children}</table>
                </div>
              ),
              th: ({ children }) => (
                <th className="px-3 py-2 text-left font-ui text-xs uppercase tracking-wider text-text-dim border-b border-elevated">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="px-3 py-2 text-text-secondary border-b border-elevated/50">
                  {children}
                </td>
              ),
              h1: ({ children }) => (
                <h1 className="font-heading text-2xl text-text-primary mt-6 mb-3">{children}</h1>
              ),
              h2: ({ children }) => (
                <h2 className="font-heading text-xl text-text-primary mt-5 mb-3">{children}</h2>
              ),
              h3: ({ children }) => (
                <h3 className="font-heading text-lg text-text-primary mt-4 mb-2">{children}</h3>
              ),
              p: ({ children }) => (
                <p className="font-body text-text-secondary leading-relaxed mb-3">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>
              ),
              li: ({ children }) => (
                <li className="text-text-secondary font-body">{children}</li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-gold pl-4 italic text-text-secondary my-3">
                  {children}
                </blockquote>
              ),
            }}
          >
            {node.content}
          </ReactMarkdown>
        </div>

        {/* Connected nodes */}
        {connectedNodes.length > 0 && (
          <div className="px-5 py-4 border-t border-elevated">
            <h4 className="font-heading text-xs uppercase tracking-wider text-text-dim mb-3">
              Connected Concepts
            </h4>
            <div className="flex flex-wrap gap-2">
              {connectedNodes.map((n) =>
                n ? (
                  <button
                    key={n.id}
                    onClick={() => handleBacklinkClick(n.id)}
                    className="px-3 py-1.5 rounded-lg bg-elevated hover:bg-accent/20 text-sm font-ui text-text-secondary hover:text-text-primary transition-all border border-transparent hover:border-accent/30"
                    style={{ '--hover-color': getCategoryColor(n.category) } as React.CSSProperties}
                  >
                    <span
                      className="inline-block w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: getCategoryColor(n.category) }}
                    />
                    {n.title}
                  </button>
                ) : null
              )}
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="px-5 py-4 border-t border-elevated">
          <h4 className="font-heading text-xs uppercase tracking-wider text-text-dim mb-3">
            Details
          </h4>
          <div className="space-y-2 text-sm font-ui">
            {node.createdAt && (
              <div className="flex gap-2">
                <span className="text-text-dim">Created:</span>
                <span className="text-text-secondary">
                  {new Date(node.createdAt).toLocaleDateString()}
                </span>
              </div>
            )}
            {node.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                <span className="text-text-dim mr-1">Tags:</span>
                {node.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 rounded text-xs bg-elevated text-text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DepthIndicator({ depth }: { depth: string }) {
  const DEPTH_ORDER = ['encountered', 'studied', 'applied', 'mastered', 'taught'] as const;
  const DEPTH_LABELS: Record<string, string> = {
    encountered: 'Encountered',
    studied: 'Studied',
    applied: 'Applied',
    mastered: 'Mastered',
    taught: 'Taught',
  };
  const DEPTH_COLORS: Record<string, string> = {
    encountered: '#4B5563',
    studied: '#6B7280',
    applied: '#7C6FFF',
    mastered: '#DAA520',
    taught: '#F97316',
  };

  const currentIndex = DEPTH_ORDER.indexOf(depth as typeof DEPTH_ORDER[number]);

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {DEPTH_ORDER.map((d, i) => (
          <div
            key={d}
            className="w-5 h-1.5 rounded-full transition-colors"
            style={{
              backgroundColor: i <= currentIndex ? DEPTH_COLORS[d] : '#1A1E2A',
            }}
          />
        ))}
      </div>
      <span
        className="text-xs font-ui uppercase tracking-wider"
        style={{ color: DEPTH_COLORS[depth] ?? '#6B7280' }}
      >
        {DEPTH_LABELS[depth] ?? depth}
      </span>
    </div>
  );
}
