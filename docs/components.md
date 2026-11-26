# Componentes

## Capa visual

### Home
- `page.tsx`: página de bienvenida y orquestación de features.
- `layout.tsx`: layout raíz con JSON-LD estructurado.

### Visores fieles
- `FaithfulReader`: entry point del modo Fiel; arma `FaithfulViewerData` y
  envuelve en `translate="no"`.
- `FaithfulViewer`: contenedor de vista fiel por tipo de archivo.
- `FaithfulPdfViewer`: visor de PDF (compacto / pdf-scroll / book).
- `FaithfulDocxViewer`: visor de DOCX (docx-preview).
- `FaithfulEpubViewer`: visor de EPUB (epubjs).
- `ViewerToolbar`: barra superior de controles (documento, búsqueda, acciones).

### Herramientas flotantes
- `HamburgerMenu`: menú flotante de submodos de lectura (Compacto / PDF / Book).
- `PdfToolsPanel`: panel flotante de herramientas PDF (zoom, búsqueda).
- `YouTubePanel`: panel flotante ajustable para previsualizar videos de YouTube.
- `YouTubeTool`: pantalla independiente para cargar y ver enlaces de YouTube.

### Utilidades
- `ViewerFactory`: selección de viewer por tipo de archivo (pdf/docx/epub).
- `SearchBar`: barra de búsqueda de texto en documentos.
- `EmptyDocumentModal`: modal cuando el documento no tiene texto extraíble.

## Props compartidas

### `FaithfulViewerProps`
- `submode`: `'compact' | 'pdf' | 'book'`.
- `onSubmodeChange`: callback de cambio de submodo.
- `initialPage`: página inicial del PDF.
- `onPageChange`: callback de cambio de página.

> El visor Cómodo (`ComfortableViewer`), `ModeSwitch` y las props de paleta /
> scroll fueron movidos a `html-viewer-export/` (proyecto separado).
