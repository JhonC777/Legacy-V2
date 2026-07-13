import { memo } from 'react';
import { cosmosFor } from '../warp/warpConfig';

const SIZE = {
  tall: 'is-tall',
  mid: 'is-mid',
  short: 'is-short',
};

function Monolith({
  collection,
  selected,
  speaking,
  onSelect,
  onEnter,
  onRegister,
}) {
  const cat = cosmosFor(collection).tint; // color de dirección cósmica por categoría

  return (
    <button
      ref={(node) => onRegister?.(collection.id, node)}
      type="button"
      className={`sp-mono mat-${collection.material} ${SIZE[collection.size] || 'is-mid'}${
        selected ? ' is-selected' : ''
      }${speaking ? ' is-speaking' : ''}`}
      style={{ left: `${collection.x}%`, top: `${collection.y}%`, '--cat': cat }}
      data-id={collection.id}
      onClick={() => {
        if (selected) onEnter(collection.id);
        else onSelect(collection.id);
      }}
      aria-label={`${collection.short}, ${collection.year}`}
      aria-current={selected ? 'true' : undefined}
    >
      <span className="sp-mono-body" aria-hidden>
        <span className="sp-mono-edge" />
        <span className="sp-mono-grain" />
        <span className="sp-mono-facet" />
        <span className="sp-mono-gloss" />
        <span className="sp-mono-sheen" />
        <span className="sp-mono-spine">{collection.short}</span>
      </span>

      {/* Reflejo / pozo de luz en el suelo — el monolito queda plantado */}
      <span className="sp-mono-floor" aria-hidden />

      {speaking && (
        <span className="sp-mono-speech lg" aria-live="polite">
          <span className="sp-mono-speech-cat">
            <span className="sp-mono-speech-dot" aria-hidden />
            {collection.category}
          </span>
          <span className="sp-mono-speech-title">{collection.title}</span>
          <span className="sp-mono-speech-author">{collection.author}</span>
          <span className="sp-mono-speech-meta">
            {collection.count} proyectos
            <span aria-hidden> · </span>
            {collection.updated}
          </span>
          <span className="sp-mono-speech-desc">{collection.abstract}</span>
          <span className="sp-mono-speech-cta">
            Clic para viajar <span aria-hidden>→</span>
          </span>
        </span>
      )}
    </button>
  );
}

export default memo(Monolith);
