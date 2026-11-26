export interface ProcessedFile {
  text: string;
}

export interface FileProcessorStrategy {
  canProcess(file: File): boolean;
  process(file: File, setOcrProgress?: (progress: number) => void): Promise<ProcessedFile>;
}
