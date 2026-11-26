# Servicios

## Features (Vertical Slice)

### `view-state`
- `ViewStateService`: carga, guarda y migra el estado de vista (página, submodo fiel).
- `useViewState()`: hook React para consumir el estado de vista.

### `documents`
- `FileProcessorFactory`: selección de estrategia por tipo de archivo.
- `FileProcessorStrategy`: contrato común de extracción de texto.
- `PdfProcessorStrategy`, `DocxProcessorStrategy`, `EpubProcessorStrategy`:
  extracción de texto plano por formato (sin generación de HTML).
- `PdfTextExtractor`: extracción de texto de PDF (pdf2md → react-pdf → OCR).
- `DocxTextExtractor`: texto plano de DOCX (vía docxToHtml intermedio).
- `EpubTextExtractor`: texto plano de EPUB (spine del OPF vía JSZip).
- `DocumentValidationService`: validación de texto extraíble (mínimo 10 caracteres).
- `OcrService`: OCR de PDFs escaneados (tesseract.js).
- `DocumentStructureService`: detección de headings/tamaños de fuente en PDF.
- `SearchService`: búsqueda de texto plano.

> Los servicios del pipeline HTML (`*ViewerService` de TXT/RTF/DOC/DOCX/EPUB,
> `ViewerFormatterService`, `TextFormatterService`, `ReadingFormatterService`,
> `DocumentColorService`, `ViewerInteractionService`, `PdfToImageConverterService`)
> fueron movidos a `html-viewer-export/` junto con el modo Cómodo.

### `youtube`
- `YouTubeUrlService`: valida y convierte enlaces de YouTube a URL de embed.

### `pdf-tools`
- `PdfSearchService`: búsqueda de texto, resaltado de coincidencias y scroll dentro del visor PDF.

## Capa de datos
- `StorageService`: IndexedDB. Guarda el archivo original, texto extraído y
  estado de vista (página, submodo fiel).
