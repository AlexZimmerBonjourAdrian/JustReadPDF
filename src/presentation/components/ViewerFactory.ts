import { FaithfulKind } from '@/data/ViewerData';

// Única fuente de verdad para decidir la vista fiel nativa a partir del archivo original.
export class ViewerFactory {
  static resolveViewerType(file: File): FaithfulKind | null {
    const name = file.name.toLowerCase();
    if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || name.endsWith('.docx')) return 'docx';
    if (file.type === 'application/epub+zip' || name.endsWith('.epub')) return 'epub';
    return null;
  }
}
