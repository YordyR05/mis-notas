import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';
import type { CategoryMeta, MediaItem, MediaStatus } from '../types/media';
import { MediaCard } from './MediaCard';

interface CategoryRowProps {
  category: CategoryMeta;
  items: MediaItem[];
  compact: boolean;
  simulatedDate?: string;
  onIncrementEpisode: (id: string) => void;
  onChangeStatus: (id: string, status: MediaStatus) => void;
  onEdit: (item: MediaItem) => void;
  onQuickAdd: (status: MediaStatus) => void;
}

export function CategoryRow({
  category,
  items,
  compact,
  simulatedDate,
  onIncrementEpisode,
  onChangeStatus,
  onEdit,
  onQuickAdd,
}: CategoryRowProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section
      className="surface-section relative overflow-hidden rounded-3xl border backdrop-blur-sm transition-colors"
      style={{ borderColor: `${category.accentHex}38` }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-60"
        style={{
          background: `linear-gradient(180deg, ${category.accentHex}1c 0%, transparent 100%)`,
        }}
      />

      {/* Row Header */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="group flex items-center gap-3 text-left"
        >
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full"
            style={{
              backgroundColor: category.accentHex,
              boxShadow: `0 0 12px ${category.accentHex}88`,
            }}
          />
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-lg font-bold tracking-tight text-main">
                {category.label}
              </h2>
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold"
                style={{
                  backgroundColor: `${category.accentHex}1f`,
                  borderColor: `${category.accentHex}45`,
                  color: category.accentHex,
                }}
              >
                {items.length}
              </span>
              {collapsed ? (
                <ChevronRight className="h-4 w-4 text-muted transition group-hover:text-main" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted transition group-hover:text-main" />
              )}
            </div>
            <p className="text-xs text-muted">{category.description}</p>
          </div>
        </button>

        <button
          onClick={() => onQuickAdd(category.id)}
          className="surface-subtle inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold text-main transition hover:brightness-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Añadir aquí
        </button>
      </div>

      {/* Cards Container */}
      {!collapsed && (
        <div className="relative px-5 pb-5">
          {items.length === 0 ? (
            <div className="surface-subtle flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-7 text-center">
              <p className="text-sm font-medium text-sub">
                Todavía no tienes títulos en “{category.shortLabel}”.
              </p>
              <p className="mt-1 text-xs text-muted">
                Usa el micrófono abajo y háblale de forma natural para agregarlos automáticamente.
              </p>
            </div>
          ) : compact ? (
            <div className="flex flex-col gap-2">
              {items.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  compact
                  simulatedDate={simulatedDate}
                  onIncrementEpisode={onIncrementEpisode}
                  onChangeStatus={onChangeStatus}
                  onEdit={onEdit}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  simulatedDate={simulatedDate}
                  onIncrementEpisode={onIncrementEpisode}
                  onChangeStatus={onChangeStatus}
                  onEdit={onEdit}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
