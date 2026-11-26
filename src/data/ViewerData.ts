// Capa de Data Types - View sin lógica de negocio
// Solo DTOs inmutables que fluyen Container -> Formatter -> View

// Formatos con vista "fiel" nativa (render del original, sin conversión a HTML)
export type FaithfulKind = 'pdf' | 'docx' | 'epub';

export type FaithfulSubmode = 'compact' | 'pdf' | 'book';

// Datos que consume la vista fiel. La Factory resuelve el tipo; la Strategy renderiza.
export interface FaithfulViewerData {
  readonly originalFile: File;
  readonly plainText: string;
  readonly submode: FaithfulSubmode;
  readonly onSubmodeChange: (submode: FaithfulSubmode) => void;
  readonly initialPage?: number;
  readonly onPageChange?: (page: number) => void;
  readonly onSearchNavigate: (lineNumber: number) => void;
}

export interface ViewerToolbarViewProps {
  readonly fileName: string;
  readonly onSearchNavigate: (lineNumber: number) => void;
  readonly plainText: string;
}
