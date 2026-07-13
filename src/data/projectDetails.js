/**
 * Detalle profundo por proyecto — lo que un proyecto de grado debe responder:
 * "¿y en sí qué ofrece?". Este módulo está pensado para ser reemplazado por
 * un backend: `detailFor(collection)` devuelve una forma estable con
 * defaults sensatos, de modo que la UI nunca queda vacía.
 *
 * Media: cada slot admite `src` (y `poster` para video). Mientras esté vacío,
 * la UI muestra el mockup aspiracional; en cuanto haya URL, renderiza el
 * <img>/<video> real automáticamente.
 */

// Entregables estándar de un proyecto de grado (mismos para todos hasta que
// el backend los provea por proyecto).
const DEFAULT_DELIVERABLES = [
  { label: 'Documento de grado', type: 'PDF', status: 'por preservar', href: '' },
  { label: 'Presentación de sustentación', type: 'PDF', status: 'por preservar', href: '' },
  { label: 'Repositorio / archivos fuente', type: 'ZIP', status: 'por preservar', href: '' },
  { label: 'Video de sustentación', type: 'MP4', status: 'por preservar', href: '' },
];

// Galería estándar (vacía → mockups). El backend rellena `src`.
const emptyMedia = () => ({
  hero: { type: 'video', src: '', poster: '' },
  gallery: [
    { type: 'image', label: 'Portada', src: '' },
    { type: 'image', label: 'Galería', src: '' },
    { type: 'image', label: 'Proceso', src: '' },
    { type: 'image', label: 'Entregable', src: '' },
  ],
});

export const PROJECT_DETAILS = {
  'col-tutoria': {
    tagline: 'Que el conocimiento circule entre pares, con método y a escala.',
    offer: [
      'Sistema de emparejamiento tutor–estudiante por afinidad y necesidad.',
      'Seguimiento medible del avance de cada acompañamiento.',
      'Infraestructura replicable por cualquier institución.',
    ],
    tools: ['React', 'Node.js', 'PostgreSQL', 'Figma'],
  },
  'col-aprendizaje': {
    tagline: 'Que cada estudiante dirija su ritmo, con acompañamiento medible.',
    offer: [
      'Ruta de aprendizaje autoguiada y personalizable.',
      'Panel de progreso con indicadores claros.',
      'Pedagogía basada en evidencia, no en intuición.',
    ],
    tools: ['Diseño instruccional', 'Analítica', 'Investigación educativa'],
  },
  'col-identidad': {
    tagline: 'Traducir la esencia institucional en un lenguaje visual coherente y escalable.',
    offer: [
      'Sistema de marca completo: logo, color, tipografía y voz.',
      'Guía de aplicación para mantener la coherencia en el tiempo.',
      'Kit de plantillas listo para todo el equipo.',
    ],
    tools: ['Illustrator', 'Figma', 'InDesign'],
  },
  'col-sonoro': {
    tagline: 'Preservar voces y relatos del barrio antes de que el ruido los disuelva.',
    offer: [
      'Cartografía auditiva del territorio.',
      'Archivo sonoro catalogado y consultable.',
      'Metodología de captura comunitaria replicable.',
    ],
    tools: ['Grabación de campo', 'Edición de audio', 'Cartografía'],
  },
  'col-aire': {
    tagline: 'Hacer visible un riesgo invisible para poder actuar sobre él.',
    offer: [
      'Red de sensores de bajo costo en el aula.',
      'Tablero de datos de calidad del aire en tiempo real.',
      'Protocolo de alerta ante niveles críticos.',
    ],
    tools: ['IoT', 'Arduino', 'Dashboards'],
  },
  'col-caribe': {
    tagline: 'Archivar color, gesto y mito caribeño como patrimonio gráfico.',
    offer: [
      'Ensayo visual editorial del Caribe.',
      'Sistema cromático extraído del territorio.',
      'Piezas expositivas listas para muestra.',
    ],
    tools: ['Fotografía', 'Diseño editorial', 'Ilustración'],
  },
  'col-editorial': {
    tagline: 'Que cada tesis se lea como una pieza preservable.',
    offer: [
      'Sistema tipográfico y de retícula editorial.',
      'Plantillas editoriales para toda la institución.',
      'Guía de estilo para autores y jurados.',
    ],
    tools: ['InDesign', 'Tipografía', 'Retícula'],
  },
  'col-aulas': {
    tagline: 'Transformar aulas sofocantes en espacios de concentración, con bajo impacto.',
    offer: [
      'Diagnóstico térmico de los espacios existentes.',
      'Intervenciones pasivas de bajo costo.',
      'Guía replicable para otras sedes.',
    ],
    tools: ['Análisis térmico', 'Diseño pasivo'],
  },
  'col-protesis': {
    tagline: 'Acercar soluciones ortopédicas a quienes el mercado deja fuera.',
    offer: [
      'Diseño abierto imprimible en 3D.',
      'Documentación completa para réplica.',
      'Ajuste paramétrico a cada persona.',
    ],
    tools: ['Impresión 3D', 'CAD', 'Diseño abierto'],
  },
  'col-bioclima': {
    tagline: 'Confort en climas tropicales sin derroche energético.',
    offer: [
      'Estrategias de diseño pasivo para el trópico.',
      'Materialidad local y responsable.',
      'Guía bioclimática aplicable a nuevos proyectos.',
    ],
    tools: ['Simulación climática', 'Diseño pasivo'],
  },
  'col-luz': {
    tagline: 'Luz diurna que mejora precisión y bienestar sin derroche energético.',
    offer: [
      'Estrategias de iluminación natural.',
      'Análisis lumínico de los espacios.',
      'Recomendaciones de diseño accionables.',
    ],
    tools: ['Análisis lumínico', 'Simulación'],
  },
  'col-paisaje': {
    tagline: 'Leer el campo como territorio de saber, no solo de extracción.',
    offer: [
      'Fotolibro editorial del paisaje productivo.',
      'Ensayo visual documental.',
      'Archivo fotográfico catalogado.',
    ],
    tools: ['Fotografía documental', 'Diseño editorial'],
  },
  'col-tipo': {
    tagline: 'Preservar y visibilizar lenguas originarias con tipografía propia.',
    offer: [
      'Familia tipográfica con glifos especiales.',
      'Especímenes y documentación de uso.',
      'Base para materiales educativos bilingües.',
    ],
    tools: ['Diseño tipográfico', 'Glyphs', 'Investigación'],
  },
  'col-codigo': {
    tagline: 'Software ligero y documentado para heredar la excelencia técnica.',
    offer: [
      'Suite de herramientas abiertas para el aula.',
      'Documentación completa para su uso.',
      'Repositorio mantenible por futuros estudiantes.',
    ],
    tools: ['Open source', 'Documentación', 'Git'],
  },
  'col-ceramica': {
    tagline: 'El oficio como conocimiento preservable.',
    offer: [
      'Colección de piezas cerámicas.',
      'Registro del proceso paso a paso.',
      'Documentación del oficio para transmitirlo.',
    ],
    tools: ['Cerámica', 'Fotografía de proceso'],
  },
  'col-habitat': {
    tagline: 'Vivienda que crece con la familia, con dignidad en los bordes.',
    offer: [
      'Sistema modular de crecimiento progresivo.',
      'Densidades y tipologías estudiadas.',
      'Guía de crecimiento para las familias.',
    ],
    tools: ['Diseño arquitectónico', 'Modelado'],
  },
  'col-museo': {
    tagline: 'Un dispositivo expositivo que viaja donde la comunidad lo necesita.',
    offer: [
      'Sistema expositivo desmontable e itinerante.',
      'Guion museográfico completo.',
      'Kit de montaje para cualquier sede.',
    ],
    tools: ['Diseño expositivo', 'Museografía'],
  },
  'col-mapas': {
    tagline: 'Mapas que miden pertenencia y los caminos reales de la comunidad.',
    offer: [
      'Cartografía afectiva del campus.',
      'Metodología participativa de mapeo.',
      'Visualizaciones consultables.',
    ],
    tools: ['Cartografía', 'Investigación', 'Visualización'],
  },
  'col-metal': {
    tagline: 'Circularidad sin renunciar a la presencia.',
    offer: [
      'Colección de mobiliario en acero reciclado.',
      'Proceso circular documentado.',
      'Planos de fabricación replicables.',
    ],
    tools: ['Diseño industrial', 'Metalistería'],
  },
  'col-voz': {
    tagline: 'Voces que documentan cómo se construye excelencia, año tras año.',
    offer: [
      'Serie de podcast de memoria institucional.',
      'Archivo de entrevistas catalogado.',
      'Guion narrativo replicable.',
    ],
    tools: ['Producción de audio', 'Narrativa'],
  },
  'col-archivo': {
    tagline: 'Que los proyectos de grado no se pierdan en discos y carpetas.',
    offer: [
      'Protocolo de preservación digital.',
      'Estándares de metadatos para el archivo.',
      'Flujo de archivo sostenible en el tiempo.',
    ],
    tools: ['Metadatos', 'Gestión documental', 'Estándares'],
  },
};

/** Forma estable para la UI, con defaults derivados si falta info. */
export function detailFor(collection) {
  if (!collection) return null;
  const d = PROJECT_DETAILS[collection.id] || {};
  return {
    tagline: d.tagline || collection.abstract,
    offer:
      d.offer && d.offer.length
        ? d.offer
        : [
            'Investigación aplicada a un problema real.',
            'Una propuesta concreta y documentada.',
            'Resultados preservados para heredarse.',
          ],
    tools: d.tools && d.tools.length ? d.tools : [collection.category],
    deliverables: d.deliverables || DEFAULT_DELIVERABLES,
    media: d.media || emptyMedia(),
  };
}
