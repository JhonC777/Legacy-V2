/**
 * Warp to Memory — dirección cósmica por categoría.
 * Cada categoría tiene un destino con color propio, para que el usuario
 * entienda intuitivamente hacia dónde viaja. Paleta fría durante el viaje
 * (blanco · azul profundo · cobre · negro); luz de destino siempre cálida.
 */

const WARM = '#d4a574'; // dorado LEGACY — la luz de llegada, coherente con la marca

export const COSMOS_BY_CATEGORY = {
  Ingeniería: { tint: '#5b8cff', warm: '#e8c79a', name: 'núcleo azul' },
  'Diseño gráfico': { tint: '#d4a574', warm: WARM, name: 'galaxia dorada' },
  'Diseño industrial': { tint: '#c98a5a', warm: WARM, name: 'forja cobre' },
  Comunicación: { tint: '#c87b4a', warm: '#e6b98a', name: 'constelación cobre' },
  Arquitectura: { tint: '#9fb4c9', warm: '#e8d3ab', name: 'campo de acero' },
};

export const DEFAULT_COSMOS = { tint: '#cbd5e6', warm: WARM, name: 'archivo' };

export function cosmosFor(collection) {
  if (!collection) return DEFAULT_COSMOS;
  return COSMOS_BY_CATEGORY[collection.category] || DEFAULT_COSMOS;
}

/** Duraciones (ms). El total vive en la ventana memorable 1.5–2.5s. */
export const WARP_TIMING = {
  total: 2200,
  reveal: 0.8, // fracción del viaje donde el destino empieza a construirse
};
