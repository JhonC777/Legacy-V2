import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DEFAULT_YEAR,
  FILTERS,
  LIBRARY_STATS,
  allCollections,
  libraryFields,
  spotlightCollections,
} from '../data/libraryCollections';
import Monolith from './library/Book';
import WarpTransition from './warp/WarpTransition';
import ProjectDetail from './ProjectDetail';
import { cosmosFor } from './warp/warpConfig';
import { createAmbience } from './ambientAudio';

const ease = [0.22, 1, 0.36, 1];
const IDLE_MS = 4500;

function matchesQuery(collection, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  return (
    collection.short.toLowerCase().includes(q) ||
    collection.title.toLowerCase().includes(q) ||
    collection.author.toLowerCase().includes(q) ||
    collection.category.toLowerCase().includes(q)
  );
}

function pickSuggestion() {
  const fresh = allCollections.find(
    (c) => c.updated === 'Hoy' && c.spotlight,
  );
  if (fresh) {
    return { id: fresh.id, reason: 'Actualizada recientemente' };
  }
  const fav = spotlightCollections[0] || allCollections.find((c) => c.favorite);
  if (fav) {
    return { id: fav.id, reason: 'Continúa explorando' };
  }
  const top = [...allCollections].sort((a, b) => b.count - a.count)[0];
  return top
    ? { id: top.id, reason: 'Más consultada' }
    : null;
}

export default function LegacyLibrary() {
  const suggestion = useMemo(() => pickSuggestion(), []);
  const [selectedId, setSelectedId] = useState(
    suggestion?.id ?? spotlightCollections[0]?.id ?? allCollections[0]?.id,
  );
  const [filter, setFilter] = useState(DEFAULT_YEAR);
  const [isFiltering, setIsFiltering] = useState(false);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('explore');
  const [ready, setReady] = useState(false);
  const [idle, setIdle] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [overBook, setOverBook] = useState(false);
  const [suggestVisible, setSuggestVisible] = useState(true);
  const [warp, setWarp] = useState(null); // { origin, tint, warm, collection } — el viaje en curso
  const [openId, setOpenId] = useState(null); // proyecto al que ya se llegó
  const [muted, setMuted] = useState(false); // ambiente interestelar

  const ambienceRef = useRef(null);
  const filterTimerRef = useRef(0);

  const rootRef = useRef(null);
  const worldRef = useRef(null);
  const voidRef = useRef(null);
  const cursorRef = useRef(null);
  const searchRef = useRef(null);
  const bookNodes = useRef(new Map());
  const pointer = useRef({
    x: 0.5,
    y: 0.5,
    px: 0,
    py: 0,
    vx: 0,
    vy: 0,
  });
  const cam = useRef({
    x: 0,
    y: 0,
    z: 0,
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
    tz: 0,
    trx: 0,
    try: 0,
  });
  const focusPull = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const lastInteract = useRef(Date.now());
  const selectedIdRef = useRef(selectedId);
  const modeRef = useRef(mode);
  const idleRef = useRef(idle);
  const t0 = useRef(performance.now());

  selectedIdRef.current = selectedId;
  modeRef.current = mode;
  idleRef.current = idle;

  const selected = useMemo(
    () => allCollections.find((c) => c.id === selectedId) ?? allCollections[0],
    [selectedId],
  );

  const suggested = useMemo(
    () => allCollections.find((c) => c.id === suggestion?.id),
    [suggestion],
  );

  /* Clasificación por disciplina — color por dirección cósmica, con conteo. */
  const categories = useMemo(() => {
    const map = new Map();
    allCollections.forEach((c) => {
      const entry = map.get(c.category);
      if (entry) entry.count += 1;
      else map.set(c.category, { name: c.category, color: cosmosFor(c).tint, count: 1 });
    });
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, []);

  const fields = useMemo(() => {
    return libraryFields
      .map((field) => ({
        ...field,
        collections: field.collections.filter((c) => {
          if (!matchesQuery(c, query)) return false;
          if (filter === 'all') return true;
          if (filter === 'favorites') return c.favorite;
          return c.year === filter;
        }),
      }))
      .filter((f) => f.collections.length > 0);
  }, [filter, query]);

  const markInteract = useCallback(() => {
    lastInteract.current = Date.now();
    setIdle(false);
    setSuggestVisible(false);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 180);
    return () => window.clearTimeout(t);
  }, []);

  /* Cambio de filtro con crossfade — el mundo se atenúa/desenfoca, se hace el
     swap oculto, y vuelve. Evita el salto abrupto al elegir un año. */
  const changeFilter = useCallback(
    (id) => {
      markInteract();
      if (id === filter) return;
      setIsFiltering(true);
      window.clearTimeout(filterTimerRef.current);
      filterTimerRef.current = window.setTimeout(() => {
        setFilter(id);
        // La selección salta al primer libro del nuevo año (siempre hay foco válido)
        const firstOfYear = allCollections.find((c) => c.year === id);
        if (firstOfYear) setSelectedId(firstOfYear.id);
        setIsFiltering(false);
      }, 260);
    },
    [markInteract, filter],
  );

  useEffect(() => () => window.clearTimeout(filterTimerRef.current), []);

  /* Ambiente interestelar — nace al llegar al archivo (ya hubo gesto: el
     cristal). Si el navegador lo suspende, revive con la primera interacción. */
  useEffect(() => {
    const amb = createAmbience();
    ambienceRef.current = amb;
    if (!amb.available) {
      setMuted(true);
      return undefined;
    }
    const kick = () => amb.start();
    kick();
    window.addEventListener('pointerdown', kick, { once: true });
    return () => {
      window.removeEventListener('pointerdown', kick);
      amb.stop();
    };
  }, []);

  const toggleSound = useCallback(() => {
    const amb = ambienceRef.current;
    if (!amb || !amb.available) return;
    amb.start();
    const nowMuted = amb.toggle();
    setMuted(nowMuted);
    markInteract();
  }, [markInteract]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (mode !== 'explore') return;
      if (Date.now() - lastInteract.current > IDLE_MS) {
        setIdle(true);
      }
    }, 800);
    return () => window.clearInterval(id);
  }, [mode]);

  /* Camera accompanies selection in XY */
  useEffect(() => {
    const node = bookNodes.current.get(selectedId);
    const root = rootRef.current;
    if (!node || !root || mode !== 'explore') return;
    const rootRect = root.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - rootRect.left;
    const cy = rect.top + rect.height / 2 - rootRect.top;
    const midX = rootRect.width / 2;
    const midY = rootRect.height / 2;
    focusPull.current.tx = (midX - cx) * 0.32;
    focusPull.current.ty = (midY - cy) * 0.24;
  }, [selectedId, mode, fields]);

  /* Interstellar camera: pan + tilt + dolly + inertia + parallax + idle drift */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let frame = 0;

    const tick = () => {
      frame += 1;
      const root = rootRef.current;
      const world = worldRef.current;
      const voidEl = voidRef.current;
      const m = modeRef.current;
      const isIdle = idleRef.current;
      const now = performance.now();
      const t = now - t0.current;

      if (root && world && (m === 'explore' || m === 'entering')) {
        const rangeX = Math.min(520, root.clientWidth * 0.3);
        const rangeY = Math.min(220, root.clientHeight * 0.18);

        let mouseX = (0.5 - pointer.current.x) * rangeX * 2;
        let mouseY = (0.5 - pointer.current.y) * rangeY * 2;

        mouseX += pointer.current.vx * 90;
        mouseY += pointer.current.vy * 90;
        pointer.current.vx *= reduced ? 0 : 0.92;
        pointer.current.vy *= reduced ? 0 : 0.92;
        if (Math.abs(pointer.current.vx) < 0.00008) pointer.current.vx = 0;
        if (Math.abs(pointer.current.vy) < 0.00008) pointer.current.vy = 0;

        let driftX = 0;
        let driftY = 0;
        if (isIdle && m === 'explore' && !reduced) {
          driftX = Math.sin(t * 0.00012) * 6;
          driftY = Math.cos(t * 0.0001) * 4;
        }

        const pullEase = reduced ? 1 : 0.038;
        focusPull.current.x +=
          (focusPull.current.tx - focusPull.current.x) * pullEase;
        focusPull.current.y +=
          (focusPull.current.ty - focusPull.current.y) * pullEase;

        cam.current.tx = mouseX + focusPull.current.x + driftX;
        cam.current.ty = mouseY + focusPull.current.y + driftY;
        cam.current.trx = (pointer.current.y - 0.5) * (reduced ? 0 : 2.4);
        cam.current.try = (0.5 - pointer.current.x) * (reduced ? 0 : 4.2);

        if (m === 'entering') {
          cam.current.tz = 130;
        } else if (selectedIdRef.current) {
          cam.current.tz = 58;
        } else {
          cam.current.tz = 0;
        }

        const easeCam = reduced ? 1 : 0.045;
        const easeRot = reduced ? 1 : 0.05;
        const easeZ = reduced ? 1 : 0.042;
        cam.current.x += (cam.current.tx - cam.current.x) * easeCam;
        cam.current.y += (cam.current.ty - cam.current.y) * easeCam;
        cam.current.z += (cam.current.tz - cam.current.z) * easeZ;
        cam.current.rx += (cam.current.trx - cam.current.rx) * easeRot;
        cam.current.ry += (cam.current.try - cam.current.ry) * easeRot;

        const x = cam.current.x;
        const y = cam.current.y;
        const z = cam.current.z;
        const rx = cam.current.rx;
        const ry = cam.current.ry;

        world.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;

        /* Atmósfera: parallax máximo 8px, pesado (vía CSS vars) */
        if (voidEl) {
          const ax = (0.5 - pointer.current.x) * 8;
          const ay = (0.5 - pointer.current.y) * 8;
          voidEl.style.setProperty('--atm-x', `${ax.toFixed(2)}px`);
          voidEl.style.setProperty('--atm-y', `${ay.toFixed(2)}px`);
        }

        /* Proximidad (scale/brillo por cercanía del puntero): lee rects de los
           libros, lo que fuerza reflow. Se actualiza a ~30fps (1 de cada 2
           frames) — imperceptible visualmente, mitad de coste en el hilo. */
        if (m === 'explore' && frame % 2 === 0) {
          const px = pointer.current.px;
          const py = pointer.current.py;
          let nearestD = Infinity;
          const sigma = 110;
          const selected = selectedIdRef.current;

          bookNodes.current.forEach((node, id) => {
            if (!node || !node.isConnected) return;
            const rect = node.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const d = Math.hypot(px - cx, py - cy);
            const gauss = Math.exp(-(d * d) / (2 * sigma * sigma));
            const isSel = id === selected;
            const scale = 1 + gauss * 0.38 + (isSel ? 0.06 : 0);
            const lift = gauss * 10 + (isSel ? 4 : 0);
            const bright = 0.72 + gauss * 0.35 + (isSel ? 0.2 : 0);
            node.style.setProperty('--prox', scale.toFixed(3));
            node.style.setProperty('--lift', `${lift.toFixed(2)}px`);
            node.style.setProperty('--bright', Math.min(1.15, bright).toFixed(3));
            if (d < nearestD) nearestD = d;
          });

          setOverBook((prev) => {
            const next = nearestD < 70;
            return prev === next ? prev : next;
          });
        }
      }

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pointer.current.px}px, ${pointer.current.py}px, 0)`;
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const onPointerMove = useCallback((event) => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const dx = nx - pointer.current.x;
    const dy = ny - pointer.current.y;
    pointer.current.vx = pointer.current.vx * 0.65 + dx * 0.35;
    pointer.current.vy = pointer.current.vy * 0.65 + dy * 0.35;
    pointer.current.x = nx;
    pointer.current.y = ny;
    pointer.current.px = event.clientX - rect.left;
    pointer.current.py = event.clientY - rect.top;
    if (Math.abs(dx) + Math.abs(dy) > 0.012) {
      lastInteract.current = Date.now();
      setIdle(false);
    }
  }, []);

  const registerBook = useCallback((id, node) => {
    if (node) bookNodes.current.set(id, node);
    else bookNodes.current.delete(id);
  }, []);

  const selectById = useCallback(
    (id) => {
      markInteract();
      setSelectedId(id);
    },
    [markInteract],
  );

  /* Warp to Memory — no se abre el archivo, se viaja hasta él.
     El viaje nace en la posición real del libro pulsado. */
  const enterCollection = useCallback(
    (id) => {
      const targetId = id || selectedIdRef.current;
      const col = allCollections.find((c) => c.id === targetId);
      if (!col || warp) return;
      markInteract();
      setSelectedId(targetId);

      const node = bookNodes.current.get(targetId);
      let origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      if (node) {
        const r = node.getBoundingClientRect();
        origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
      const cosmos = cosmosFor(col);
      setWarp({ origin, tint: cosmos.tint, warm: cosmos.warm, collection: col });
      try {
        window.history.pushState({ project: targetId }, '', `#/proyecto/${targetId}`);
      } catch (e) {
        /* history no disponible */
      }
    },
    [markInteract, warp],
  );

  const closeProject = useCallback(() => {
    setOpenId(null);
    setWarp(null);
    markInteract();
    if (window.location.hash.startsWith('#/proyecto')) {
      window.history.pushState({}, '', window.location.pathname + window.location.search);
    }
  }, [markInteract]);

  useEffect(() => {
    const onPop = () => {
      if (!window.location.hash.startsWith('#/proyecto')) {
        setOpenId(null);
        setWarp(null);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const exitInside = useCallback(() => {
    setMode('explore');
    markInteract();
  }, [markInteract]);

  const acceptSuggestion = useCallback(() => {
    if (!suggestion) return;
    selectById(suggestion.id);
    setSuggestVisible(false);
  }, [suggestion, selectById]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setToolsOpen(true);
        window.setTimeout(() => searchRef.current?.focus(), 30);
        markInteract();
        return;
      }
      if (mode === 'inside' || mode === 'entering') {
        if (event.key === 'Escape') {
          event.preventDefault();
          exitInside();
        }
        return;
      }
      if (event.key === 'Enter' && selectedId) {
        event.preventDefault();
        enterCollection(selectedId);
      }
      if (event.key === 'Escape') {
        if (toolsOpen || query) {
          setQuery('');
          setToolsOpen(false);
          searchRef.current?.blur();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    mode,
    selectedId,
    query,
    toolsOpen,
    enterCollection,
    exitInside,
    markInteract,
  ]);

  return (
    <section
      ref={rootRef}
      id="proyectos"
      className={`sp-root${ready ? ' is-ready' : ''}${
        selectedId ? ' has-focus' : ''
      }${idle ? ' is-idle' : ''}${overBook ? ' is-over-book' : ''}${
        toolsOpen ? ' tools-open' : ''
      }${warp ? ' is-warping' : ''}${openId ? ' has-project' : ''}${
        isFiltering ? ' is-filtering' : ''
      } mode-${mode}`}
      aria-label="Espacio LEGACY"
      onPointerMove={onPointerMove}
      onPointerDown={markInteract}
    >
      <div className="sp-void" ref={voidRef} aria-hidden>
        <div className="sp-grain" />
        <div className="sp-nebula" />
        <div className="sp-aurora" />
        <div className="sp-starfield" />
        <div className="sp-starfield sp-starfield-far" />
        <div className="sp-haze" />
        <div className="sp-light" />
        <div className="sp-dust" />
        <div className="sp-motes">
          <span className="sp-mote sp-mote-1" />
          <span className="sp-mote sp-mote-2" />
          <span className="sp-mote sp-mote-3" />
          <span className="sp-mote sp-mote-4" />
          <span className="sp-mote sp-mote-5" />
        </div>
        <div className="sp-vignette" />
      </div>

      <div className="sp-cursor" ref={cursorRef} aria-hidden />

      {/* Cabecera del archivo — da escala e institución */}
      <motion.header
        className="sp-masthead"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.4, ease }}
      >
        <span className="sp-masthead-mark legacy-wordmark">LEGACY</span>
        <span className="sp-masthead-stat">
          <strong>{LIBRARY_STATS.preservedTotal}</strong>{' '}
          {LIBRARY_STATS.preservedLabel.toLowerCase()}
        </span>
        <span className="sp-masthead-inst">{LIBRARY_STATS.institution}</span>
      </motion.header>

      {/* Leyenda de categorías — el mapa de colores del cosmos */}
      <motion.aside
        className="sp-legend"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.6, ease }}
        aria-label="Clasificación por disciplina"
      >
        <span className="sp-legend-head">Clasificación</span>
        {categories.map((c) => (
          <span key={c.name} className="sp-legend-item">
            <span
              className="sp-legend-dot"
              style={{ '--cat': c.color }}
              aria-hidden
            />
            <span className="sp-legend-name">{c.name}</span>
            <span className="sp-legend-count">{c.count}</span>
          </span>
        ))}
      </motion.aside>

      <div className="sp-stage">
        <motion.div
          ref={worldRef}
          className="sp-world"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, ease }}
        >
          {fields.map((field) => (
            <div key={field.id} className="sp-field" data-year={field.year}>
              <div className="sp-monument" aria-hidden>
                <span className="sp-monument-year legacy-wordmark">
                  {field.year}
                </span>
                <span className="sp-monument-tag">
                  <span className="sp-monument-line" />
                  Promoción · {field.collections.length} colecciones
                </span>
              </div>
              <div className="sp-horizon" aria-hidden />
              <div className="sp-field-space">
                {field.collections.map((collection) => (
                  <Monolith
                    key={collection.id}
                    collection={collection}
                    selected={collection.id === selectedId}
                    speaking={
                      collection.id === selectedId && mode === 'explore'
                    }
                    onSelect={selectById}
                    onEnter={enterCollection}
                    onRegister={registerBook}
                  />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Suggestion — guides without commanding */}
      <AnimatePresence>
        {suggestVisible && suggested && mode === 'explore' && ready && (
          <motion.button
            type="button"
            className="sp-suggest lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.55, ease }}
            onClick={acceptSuggestion}
          >
            <span className="sp-suggest-reason">{suggestion.reason}</span>
            <span className="sp-suggest-name">{suggested.short}</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Tools — Liquid Glass, almost invisible until needed */}
      <div className="sp-hud">
        <button
          type="button"
          className={`sp-sound lg${muted ? ' is-muted' : ''}`}
          aria-label={muted ? 'Activar ambiente' : 'Silenciar ambiente'}
          aria-pressed={!muted}
          onClick={toggleSound}
        >
          <span className="sp-sound-wave" aria-hidden>
            ♪
          </span>
          <span className="sp-sound-slash" aria-hidden />
        </button>

        <button
          type="button"
          className="sp-tool-reveal lg"
          aria-label="Buscar"
          onClick={() => {
            setToolsOpen(true);
            window.setTimeout(() => searchRef.current?.focus(), 30);
            markInteract();
          }}
        >
          ⌕
        </button>

        <div className="sp-tools">
          <label className="sp-spotlight lg">
            <span className="sp-spotlight-icon" aria-hidden>
              ⌕
            </span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                markInteract();
              }}
              onFocus={() => setToolsOpen(true)}
              onBlur={() => {
                if (!query && filter === 'all') {
                  window.setTimeout(() => setToolsOpen(false), 180);
                }
              }}
              placeholder="Buscar..."
              autoComplete="off"
            />
            <kbd>⌘K</kbd>
          </label>

          <div className="sp-capsule lg" role="tablist" aria-label="Filtros">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                className={`sp-pill${filter === item.id ? ' is-active' : ''}`}
                onClick={() => changeFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Warp to Memory — el viaje */}
      {warp && (
        <WarpTransition
          origin={warp.origin}
          tint={warp.tint}
          warm={warp.warm}
          onReveal={() => setOpenId(warp.collection.id)}
          onComplete={() => setWarp(null)}
        />
      )}

      {/* Llegada — el proyecto preservado */}
      <AnimatePresence>
        {openId && (
          <ProjectDetail
            key={openId}
            collection={allCollections.find((c) => c.id === openId)}
            onBack={closeProject}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === 'inside' && selected && (
          <motion.div
            className="sp-inside"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
          >
            <button
              type="button"
              className="sp-inside-veil"
              aria-label="Volver"
              onClick={exitInside}
            />
            <motion.div
              className={`sp-inside-mono mat-${selected.material}`}
              initial={{ scale: 0.55, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.04, opacity: 0 }}
              transition={{ duration: 0.75, ease }}
            />
            <motion.div
              className="sp-inside-glass"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.55, ease }}
            >
              <p className="sp-inside-year">{selected.year}</p>
              <h2 className="sp-inside-title">{selected.title}</h2>
              <p className="sp-inside-author">{selected.author}</p>
              <p className="sp-inside-meta">
                {selected.category}
                <span aria-hidden> · </span>
                {selected.count} proyectos
                <span aria-hidden> · </span>
                {selected.updated}
              </p>
              <p className="sp-inside-body">{selected.abstract}</p>
              <button
                type="button"
                className="sp-inside-back"
                onClick={exitInside}
              >
                Esc
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
