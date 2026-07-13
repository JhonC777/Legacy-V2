import { memo } from 'react';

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
  return (
    <button
      ref={(node) => onRegister?.(collection.id, node)}
      type="button"
      className={`sp-mono mat-${collection.material} ${SIZE[collection.size] || 'is-mid'}${
        selected ? ' is-selected' : ''
      }${speaking ? ' is-speaking' : ''}`}
      style={{ left: `${collection.x}%`, top: `${collection.y}%` }}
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
        <span className="sp-mono-sheen" />
      </span>
      <span className="sp-mono-label">
        <span className="sp-mono-name">{collection.short}</span>
      </span>
      {speaking && (
        <span className="sp-mono-speech" aria-live="polite">
          <span className="sp-mono-speech-title">{collection.short}</span>
          <span className="sp-mono-speech-meta">
            {collection.count} proyectos
            <span aria-hidden> · </span>
            {collection.updated}
          </span>
          <span className="sp-mono-speech-desc">{collection.abstract}</span>
        </span>
      )}
    </button>
  );
}

export default memo(Monolith);
