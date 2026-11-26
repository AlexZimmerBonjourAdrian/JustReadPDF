import { PdfTextExtractor } from '../PdfTextExtractor';
import { FileProcessorStrategy, ProcessedFile } from '../FileProcessorStrategy';
import { LoggerService } from '../LoggerService';

export class PdfProcessorStrategy implements FileProcessorStrategy {
  canProcess(file: File): boolean {
    const name = file.name.toLowerCase();
    const type = (file.type || '').toLowerCase();
    return type === 'application/pdf' || name.endsWith('.pdf');
  }

  async process(file: File, setOcrProgress?: (progress: number) => void): Promise<ProcessedFile> {
    const end = LoggerService.start('PdfStrategy', `process ${file.name}`);
    const text = await PdfTextExtractor.extractPlainText(file, setOcrProgress);
    LoggerService.info('PdfStrategy', `OK ${file.name} (texto ${text.length} chars)`);
    end();
    return { text };
  }
}
