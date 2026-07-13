# LEGACY — Documento de visión

## Qué es LEGACY

LEGACY es un archivo premium de proyectos de grado: una experiencia web cinematográfica donde los trabajos que merecen ser recordados se presentan con el máximo cuidado visual e institucional.

Contexto: IED Germán Vargas Cantillo.

Tagline: *Donde la excelencia se preserva para siempre.*

---

## Promesa de experiencia

La web no es un dashboard ni un listado genérico. Es un **trailer + museo + editorial de lujo**.

- Ritmo cinematográfico: cada entrada se siente como un acto, no como scroll al azar.
- Tipografía editorial y presencia de marca fuerte (LEGACY como señal hero).
- Silencio visual: menos contenido, más atmósfera.
- Motion con intención: animar solo lo que cuenta la historia.
- **El cristal es el portal:** no hay CTA de botón en el home; entrar al archivo es atravesar el cristal.
- **La biblioteca:** tras el boom, una sala vault oscura — estanterías de volúmenes, densidad de archivo, ficha solemne. No “proyectos destacados” tipo landing.
- Estándar: absurdamente pro y premium de punta a punta.
- Presentación: pensado para pantalla grande / sala oscura (~40 personas).

---

## Qué se preserva

Cada proyecto de grado en el archivo debe poder guardar, con calidad de museo:

| Tipo | Rol |
|------|-----|
| **Portada** | Imagen hero del proyecto |
| **Fotos** | Galería de alta calidad del proceso y resultado |
| **Videos** | Cortes cortos / demo / walkthrough |
| **Ficha** | Título, autor, categoría, año, abstract |
| **Entregable** | PDF o enlace al trabajo completo (opcional) |

Enfoque: **biblioteca + museo vivo** — los mejores proyectos de grado preservados como volúmenes, no listados en cards.

---

## Principios de diseño premium

1. **Menos ruido, más presencia** — aire, jerarquía clara, densidad solo cuando narra “archivo”.
2. **Un acto por sección** — una idea, un headline, una intención.
3. **Media como ancla real** — fotos y video reales; placeholders solo temporales.
4. **Sin UI genérica** — evitar clutter de cards claras, pills y CTAs redondos de SaaS.
5. **Brand first** — en superficies branded, LEGACY no puede quedar reducido a texto de nav.
6. **Sostener el nivel** — el estándar del primer frame debe mantenerse en todo el producto.

---

## Estado actual del código

- **Home:** Hero cinematográfico (`EpicBackground` + `LegacyCrystal`).
- **Portal:** cristal clicable → zoom → boom → biblioteca.
- **Biblioteca:** espacio digital (no página): cámara virtual, monolitos flotantes, proximidad tipo Dock, HUD Liquid Glass, zoom para entrar. Metáfora de museo / visionOS.
- Existen pero **aún no montados:** `Navbar`, `Stats`, `Benefits`, `Footer`.
- Media real / backend: pendiente.

---

## Dirección técnica futura (brief)

- Sustituir covers/spines mock por portadas, fotos y videos reales.
- Modelo de proyecto completo + almacenamiento.
- Detalle de volumen a nivel editorial (galería, demo, PDF).
- Escala real del archivo institucional (cientos de volúmenes) con la misma solemnidad.
