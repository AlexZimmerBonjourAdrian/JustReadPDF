# Arquitectura — JustReadPDF

## Enfoque: Vertical Slice

El proyecto adopta **Vertical Slice Architecture**: cada feature es un slice autocontenido con sus propias capas de datos, negocio y UI.

### Estructura

```text
src/
  app/                      # Composición de features (Next.js View)
  core/                     # Infraestructura compartida
  features/
    view-state/             # Estado de vista
    documents/              # Documentos
    youtube/                # YouTube
  data/                     # (legacy)
  business/services/        # (legacy)
  presentation/components/  # Componentes de vista
    viewers/
      faithful/             # Vista fiel: render nativo del original
        FaithfulReader.tsx  # Estado de navegación fiel (página, submodo)
        FaithfulViewer.tsx  # Shell toolbar + switch por formato
        FaithfulPdfViewer.tsx
        FaithfulDocxViewer.tsx
        FaithfulEpubViewer.tsx
```

### Modo de lectura

- **Fiel** (`FaithfulReader` → `FaithfulViewer`): único modo de lectura.
  Render nativo del archivo original (react-pdf, docx-preview, epubjs) para
  PDF/DOCX/EPUB. Envuelto en `translate="no"` para proteger canvas/text layer
  de Google Translate.
- `ViewerFactory.resolveViewerType()` decide si un archivo tiene vista fiel.
- El pipeline solo extrae **texto plano** (búsqueda + validación); ya no se
  genera HTML de visualización en este proyecto.

> El modo **Cómodo** (visor del HTML convertido, con paletas y Google
> Translate) fue extraído a `html-viewer-export/` para un proyecto separado.
> Ver `docs/html-viewer-export.md`.

### Regla de dependencias

- `UI → Service → Repository → Storage`
- Un slice no importa de otro slice; solo de `core` o de su `index.ts`.
- La app (`src/app`) solo compone features.

### Slices actuales

- **view-state**: persistencia y restauración de página y submodo fiel.
- **documents**: extracción de texto de PDF, DOCX, EPUB.
- **youtube**: herramienta independiente de previsualización de videos de YouTube.
