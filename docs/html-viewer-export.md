# Separación del modo "Cómodo" (HTML) — 2026-11-26

## Contexto

JustReadPDF pasó de tener dos modos de lectura a uno solo:

- **Modo Fiel** (se queda, modo único y por defecto): render nativo del
  archivo original — PDF con react-pdf, DOCX con docx-preview, EPUB con
  epubjs. Es el modo de lectura cómoda del documento real.
- **Modo Cómodo** (extraído): mostraba el **archivo convertido a HTML**
  generado por el pipeline de estrategias, con paletas de color y soporte de
  Google Translate. Se movió a `html-viewer-export/` para un proyecto
  diferente cuyo propósito es inspeccionar/mostrar el HTML convertido.

## Qué se movió a `html-viewer-export/`

Copia snapshot (misma estructura `src/`) de:

- **Visor**: `ComfortableViewer.tsx`, `document-html.ts` (parseo + scoping
  de CSS), `ModeSwitch.tsx`, `ViewerToolbar.tsx`, `SearchBar.tsx`.
- **Pipeline HTML**: `FileProcessorFactory`, `FileProcessorStrategy`, las 6
  estrategias (PDF/TXT/RTF/DOC/DOCX/EPUB), los `*ViewerService` que generan
  HTML, `ViewerFormatterService`, `TextFormatterService`,
  `ReadingFormatterService`, `DocumentColorService`,
  `ViewerInteractionService`.
- **Soporte**: `PdfTextExtractor`, `OcrService`, `DocumentStructureService`,
  `SearchService`, `DocumentValidationService`, `LoggerService`,
  `data/ViewerData.ts`.

Ver `html-viewer-export/README.md` para dependencias npm, estructura y notas
de integración en el proyecto destino. El paquete incluye además un scaffold
(`package.json`, `tsconfig.json`, `next.config.ts`), `StorageService` con
persistencia del HTML, `view-state` completo y un HomeClient de referencia
en `reference/ComfortableHomeClient.tsx`.

## Qué quedó en JustReadPDF

- Solo formatos con vista fiel: **PDF, DOCX, EPUB**. Se eliminó el soporte de
  TXT, RTF y DOC (solo eran visualizables vía HTML convertido).
- Extracción de **texto plano** por formato (`FileProcessorStrategy` ahora
  retorna `{ text }`), usada para búsqueda (`SearchBar`) y validación
  (`DocumentValidationService`, mínimo 10 caracteres).
- `DocxViewerService`/`EpubViewerService` se convirtieron en
  `DocxTextExtractor`/`EpubTextExtractor` (solo texto, sin HTML).
- `PdfTextExtractor.extractHtml()` eliminado; `extractPlainText()` ahora
  acepta callback de progreso OCR.
- `StorageService` ya no persiste `html`, `viewMode`, `scrollY` ni `palette`;
  solo `pageNumber` y `faithfulSubmode`.
- `view-state` reducido a `pageNumber` + `faithfulSubmode`.
- Eliminados: `ModeSwitch`, `ComfortableViewer`, paletas (`DocPaletteName`),
  `PdfToImageConverterService` (código muerto) y dependencias npm
  `@file-viewer/doc`, `@iamjariwala/react-doc-viewer`,
  `@shahajimbhosle/local-doc-viewer`, `file-saver`, `html2pdf.js`.
- `tsconfig.json` excluye `html-viewer-export/` para que el snapshot no se
  compile como parte de la app.

## Notas

- Los datos persistidos en IndexedDB de usuarios anteriores pueden contener
  los campos eliminados (`html`, `viewMode`, etc.); se ignoran al cargar.
- El accept de archivos ahora es `.pdf,.docx,.epub`.
