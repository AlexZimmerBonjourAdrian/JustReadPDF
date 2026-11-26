import { EpubTextExtractor } from '../EpubTextExtractor';
import { FileProcessorStrategy, ProcessedFile } from '../FileProcessorStrategy';
import { LoggerService } from '../LoggerService';

export class EpubProcessorStrategy implements FileProcessorStrategy {
  canProcess(file: File): boolean {
    return EpubTextExtractor.isValidEpubFile(file);
  }

  async process(file: File): Promise<ProcessedFile> {
    const text = await EpubTextExtractor.extractPlainText(file);
    LoggerService.info('EpubStrategy', `OK ${file.name} (texto ${text.length} chars)`);
    return { text };
  }
}
