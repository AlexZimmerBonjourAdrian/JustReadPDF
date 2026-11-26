# Presentation Layer

Componentes React de vista. Solo renderizan: la lógica vive en
`business/services` y `features/*`.

## Estructura

```text
components/
  viewers/
    faithful/           # Modo Fiel: render nativo del original
      FaithfulReader.tsx    # Entry point (estado + translate="no")
      FaithfulViewer.tsx    # Shell: toolbar + switch por formato
      FaithfulPdfViewer.tsx # react-pdf (compacto / pdf-scroll / book)
      FaithfulDocxViewer.tsx# docx-preview
      FaithfulEpubViewer.tsx# epubjs
  ViewerToolbar.tsx     # Barra: documento + búsqueda + acciones
  SearchBar.tsx         # Búsqueda de texto plano
  HamburgerMenu.tsx     # Submodos de lectura (compacto/pdf/book)
  EmptyDocumentModal.tsx# Popup "sin texto extraíble"
  ViewerFactory.ts      # Tipo de viewer fiel por archivo (pdf/docx/epub)
```

## Notas

- El modo **Cómodo** (HTML convertido, paletas) se extrajo a
  `html-viewer-export/` — proyecto separado. Ver `docs/html-viewer-export.md`.
- `ViewerFactory` es la única fuente de verdad para decidir el tipo de vista
  fiel a partir del `File` original.
- Los subcomponentes pesados se cargan con `next/dynamic` (`ssr: false`) en
  `HomeClient`.
