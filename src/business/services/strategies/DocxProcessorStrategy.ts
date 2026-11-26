import { DocxTextExtractor } from '../DocxTextExtractor';
import { FileProcessorStrategy, ProcessedFile } from '../FileProcessorStrategy';
import { LoggerService } from '../LoggerService';

export class DocxProcessorStrategy implements FileProcessorStrategy {
  canProcess(file: File): boolean {
    return DocxTextExtractor.isValidDocxFile(file);
  }

  async process(file: File): Promise<ProcessedFile> {
    const text = await DocxTextExtractor.extractPlainText(file);
    LoggerService.info('DocxStrategy', `OK ${file.name} (texto ${text.length} chars)`);
    return { text };
  }
}
