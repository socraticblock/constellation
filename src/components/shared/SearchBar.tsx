/**
 * SearchBar — Global search for the constellation graph
 */
import { useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useGraphStore } from '@/lib/store';
import type { WikiNode } from '@/lib/types';

export function SearchBar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { searchQuery, setSearchQuery, graphData } = useGraphStore();

  // Open search with / key
  useRef(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        setSearchQuery('');
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const results: WikiNode[] = searchQuery && graphData
    ? graphData.nodes.filter((n) =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.summary.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-elevated rounded-lg px-3 py-2 w-64 border border-transparent focus-within:border-accent/50 transition-colors">
        <Search className="h-4 w-4 text-text-dim shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search concepts... (/)"
          className="bg-transparent text-sm font-ui text-text-primary placeholder:text-text-dim outline-none w-full"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="text-text-dim hover:text-text-primary shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Results dropdown */}
      {searchQuery && results.length > 0 && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-surface border border-elevated rounded-lg shadow-xl overflow-hidden z-50">
          {results.slice(0, 8).map((node) => (
            <button
              key={node.id}
              onClick={() => {
                useGraphStore.getState().selectNode(node.id);
                setSearchQuery('');
                inputRef.current?.blur();
              }}
              className="w-full px-4 py-3 text-left hover:bg-elevated transition-colors border-b border-elevated/50 last:border-0"
            >
              <p className="text-sm font-ui text-text-primary">{node.title}</p>
              <p className="text-xs text-text-dim mt-0.5 truncate">{node.summary}</p>
            </button>
          ))}
          {results.length > 8 && (
            <div className="px-4 py-2 text-xs text-text-dim font-ui">
              +{results.length - 8} more results
            </div>
          )}
        </div>
      )}

      {searchQuery && results.length === 0 && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-surface border border-elevated rounded-lg px-4 py-3 shadow-xl z-50">
          <p className="text-sm text-text-dim font-ui">No concepts found</p>
        </div>
      )}
    </div>
  );
}
