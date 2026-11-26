'use client';

import FaithfulViewer from './FaithfulViewer';
import type { FaithfulKind, FaithfulSubmode, FaithfulViewerData } from '@/data/ViewerData';

interface FaithfulReaderProps {
  kind: FaithfulKind;
  file: File;
  plainText: string;
  submode: FaithfulSubmode;
  onSubmodeChange: (submode: FaithfulSubmode) => void;
  initialPage: number;
  onPageChange: (page: number) => void;
  toolbarActions?: React.ReactNode;
}

// Sistema "fiel": renderiza el viewer nativo del formato (pdf/docx/epub).
// translate="no" protege el text layer de react-pdf y los iframes de epubjs
// de la mutación de DOM que hace Google Translate.
export default function FaithfulReader({ kind, file, plainText, submode, onSubmodeChange, initialPage, onPageChange, toolbarActions }: FaithfulReaderProps) {
  const data: FaithfulViewerData = {
    originalFile: file,
    plainText,
    submode,
    onSubmodeChange,
    initialPage,
    onPageChange,
    onSearchNavigate: () => {},
  };

  return (
    <div translate="no" className="flex-1 min-h-0 flex flex-col">
      <FaithfulViewer kind={kind} data={data} toolbarActions={toolbarActions} />
    </div>
  );
}
