'use client';

import dynamic from 'next/dynamic';
import ViewerToolbar from '../../ViewerToolbar';
import type { FaithfulKind, FaithfulViewerData } from '@/data/ViewerData';

const FaithfulPdfViewer = dynamic(() => import('./FaithfulPdfViewer'), { ssr: false });
const FaithfulDocxViewer = dynamic(() => import('./FaithfulDocxViewer'), { ssr: false });
const FaithfulEpubViewer = dynamic(() => import('./FaithfulEpubViewer'), { ssr: false });

interface FaithfulViewerProps {
  kind: FaithfulKind;
  data: FaithfulViewerData;
  toolbarActions?: React.ReactNode;
}

// Shell de la vista fiel: toolbar común + render nativo del formato ya resuelto por ViewerFactory.
export default function FaithfulViewer({ kind, data, toolbarActions }: FaithfulViewerProps) {
  const { originalFile, plainText, submode, onSubmodeChange, initialPage, onPageChange, onSearchNavigate } = data;

  return (
    <div className="flex-1 min-h-0 bg-[#0f0f0f] overflow-hidden flex flex-col">
      <ViewerToolbar fileName={originalFile.name} plainText={kind === 'pdf' ? '' : plainText} onSearchNavigate={onSearchNavigate} actions={toolbarActions} />
      {kind === 'pdf' && <FaithfulPdfViewer file={originalFile} initialPage={initialPage} onPageChange={onPageChange} submode={submode} onSubmodeChange={onSubmodeChange} />}
      {kind === 'docx' && <FaithfulDocxViewer file={originalFile} submode={submode} />}
      {kind === 'epub' && <FaithfulEpubViewer file={originalFile} submode={submode} />}
    </div>
  );
}
