'use client';

import { useState, useEffect, useRef } from 'react';
import { useViewState } from '@/features/view-state';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { StorageService } from '@/data/StorageService';
import { FileProcessorFactory, ProcessedFile, DocumentValidationService, ViewerFactory } from '@/features/documents';
import EmptyDocumentModal from '@/presentation/components/EmptyDocumentModal';
import FaithfulReader from '@/presentation/components/viewers/faithful/FaithfulReader';
import { LoggerService } from '@/business/services/LoggerService';
import dynamic from 'next/dynamic';

const HamburgerMenu = dynamic(() => import('@/presentation/components/HamburgerMenu'), { ssr: false });
const YouTubePanel = dynamic(() => import('@/features/youtube').then(m => m.YouTubePanel), { ssr: false });

const ACCEPT_ATTR = '.pdf,.docx,.epub,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/epub+zip';

export default function HomeClient() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [ocrProgress, setOcrProgress] = useState<number>(0);

  const saveViewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [emptyDoc, setEmptyDoc] = useState<{ fileName: string; detail: string } | null>(null);

  const { state: viewState, update: updateViewState, flush: flushViewState } = useViewState();
  const initialPage = viewState.pageNumber;
  const faithfulSubmode = viewState.faithfulSubmode;

  const resetViewer = () => {
    setPdfFile(null);
    setExtractedText('');
    updateViewState({ pageNumber: 1, faithfulSubmode: 'compact' });
  };



  useEffect(() => {
    loadStoredDocument();
  }, []);

  useEffect(() => {
    const flush = () => {
      flushViewState();
    };
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  const loadStoredDocument = async () => {
    LoggerService.debug('App', 'loadStoredDocument ...');
    try {
      const stored = await StorageService.loadDocument();
      if (stored) {
        LoggerService.info('App', `stored encontrado: ${stored.file.name}`);
        setPdfFile(stored.file);
        setExtractedText(stored.extractedText);
        updateViewState({
          pageNumber: stored.pageNumber ?? 1,
          faithfulSubmode: stored.faithfulSubmode === 'pdf' || stored.faithfulSubmode === 'book' ? stored.faithfulSubmode : 'compact',
        });
        if (!DocumentValidationService.hasExtractableText(stored.extractedText)) {
          LoggerService.warn('App', `stored sin texto: ${stored.file.name}`);
          setEmptyDoc({ fileName: stored.file.name, detail: DocumentValidationService.emptyDetail(stored.extractedText) });
        }
      }
    } catch (error) {
      LoggerService.error('App', 'loadStoredDocument falló:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const processFile = async (file: File) => {
    LoggerService.info('App', `upload ${file.name} (${file.type || 'sin-type'}, ${(file.size / 1024).toFixed(1)}KB)`);
    setEmptyDoc(null);

    // Validate file type using factory
    if (!FileProcessorFactory.isValidFile(file)) {
      alert('Por favor sube un archivo PDF, DOCX o EPUB');
      return;
    }

    setPdfFile(file);
    setExtractedText('');
    setIsExtracting(true);

    try {
      const strategy = FileProcessorFactory.getStrategy(file);
      if (!strategy) {
        throw new Error('No strategy found for file type');
      }

      // Solo extracción de texto plano: la vista fiel renderiza el archivo
      // original; el texto alimenta búsqueda y validación.
      const processed: ProcessedFile = await strategy.process(file, setOcrProgress);
      LoggerService.info('App', `procesado OK: texto ${processed.text.length} chars`);

      // Validación: sin texto extraíble -> popup, no viewer vacío
      if (!DocumentValidationService.hasExtractableText(processed.text)) {
        resetViewer();
        await StorageService.clearDocuments();
        setEmptyDoc({ fileName: file.name, detail: DocumentValidationService.emptyDetail(processed.text) });
        return;
      }

      setExtractedText(processed.text);

      // Save to IndexedDB (archivo original + texto extraído + estado de vista)
      await StorageService.saveDocument(file, processed.text, { pageNumber: 1, faithfulSubmode: 'compact' });
    } catch (error) {
      LoggerService.error('App', 'handleFileUpload falló:', error);
      resetViewer();
      setEmptyDoc({
        fileName: file.name,
        detail: `No se pudo procesar el archivo${error instanceof Error ? `: ${error.message}` : '.'} Puede estar dañado, protegido o ser una imagen sin texto legible.`,
      });
    } finally {
      setIsExtracting(false);
      setOcrProgress(0);
    }
  };

  const handleClearStorage = async () => {
    LoggerService.debug('App', 'clear storage');
    await StorageService.clearDocuments();
    setPdfFile(null);
    setExtractedText('');
  };

  const faithfulKind = pdfFile ? ViewerFactory.resolveViewerType(pdfFile) : null;

  const toolbarActions = (
    <>
      <label className="px-3 py-[6px] bg-[#C0392B] text-white rounded-[8px] hover:bg-[#A93226] transition-colors cursor-pointer text-[12px] font-medium shrink-0">
        <span>Cargar otro</span>
        <input type="file" accept={ACCEPT_ATTR} onChange={handleFileUpload} className="hidden" />
      </label>
      <button onClick={handleClearStorage} className="px-3 py-[6px] bg-[#25282B] border border-[#2A2E33] text-[#9CA3AF] rounded-[8px] hover:border-[#3A3E44] hover:text-white transition-colors text-[12px] shrink-0">Limpiar</button>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col relative">

      {/* DocumentView - Prioridad máxima */}
      <div className="flex-1 flex flex-col bg-[#0f0f0f]">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-24">
            <p className="text-[13px] tracking-[0.08em] uppercase text-[#6B7280]">Cargando documento…</p>
          </div>
        ) : isExtracting ? (
          <div className="flex-1 flex flex-col items-center justify-center py-24 gap-4">
            <p className="text-[14px] text-[#e5e5e5] font-medium">
              {ocrProgress > 0 ? `Procesando con OCR — ${ocrProgress.toFixed(0)}%` : 'Extrayendo texto…'}
            </p>
            {ocrProgress > 0 && (
              <div className="w-[320px] h-[3px] bg-[#25282B] rounded-full overflow-hidden">
                <div className="h-full bg-[#C0392B] transition-all duration-300" style={{ width: `${ocrProgress}%` }} />
              </div>
            )}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {pdfFile ? (() => {
              const viewerKey = faithfulKind ? `faithful-${faithfulKind}` : 'faithful-unavailable';

              return (
                <motion.div
                  key={`${viewerKey}-viewer`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="flex-1 min-h-0 flex flex-col"
                >
                  <div className="relative flex-1 min-h-0 flex flex-col">
                    {faithfulKind ? (
                      <FaithfulReader
                        kind={faithfulKind}
                        file={pdfFile}
                        plainText={extractedText}
                        submode={faithfulSubmode}
                        onSubmodeChange={(m) => { updateViewState({ faithfulSubmode: m }); }}
                        initialPage={initialPage}
                        onPageChange={(p) => { updateViewState({ pageNumber: p }); }}
                        toolbarActions={toolbarActions}
                      />
                    ) : (
                      <div className="flex-1 min-h-0 flex flex-col bg-[#0f0f0f]">
                        <div className="flex-1 flex items-center justify-center">
                          <p className="text-[13px] text-[#9CA3AF]">Vista fiel no disponible para este formato.</p>
                        </div>
                      </div>
                    )}
                    <HamburgerMenu
                      submode={faithfulSubmode}
                      onSubmodeChange={(m) => { updateViewState({ faithfulSubmode: m }); }}
                    />
                    <YouTubePanel />
                  </div>
                </motion.div>
              );
            })() : (
              <motion.div
                key="welcome-screen"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex-1 flex items-center justify-center px-6 lg:px-8 py-12"
              >
                <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                  <div className="lg:col-span-7">
                    <p className="text-[11px] tracking-[0.14em] uppercase text-[#C0392B] font-semibold mb-3">Lector privado · 100% local</p>
<p className="text-[10px] tracking-[0.12em] uppercase text-[#6B7280] mb-4">Versión 1.0.0</p>
                    <h1 className="font-serif text-[42px] md:text-[52px] font-bold tracking-[-0.03em] leading-[0.95] text-white mb-4">Lee documentos<br />largos sin perder<br /><span className="font-normal italic text-[#9CA3AF]">el formato.</span></h1>
                    <p className="text-[15px] leading-[1.7] text-[#9CA3AF] max-w-[48ch] mb-8">Sube PDF, DOCX o EPUB. Visualizamos el documento original con su formato intacto, listo para buscar y consultar sin subidas.</p>
                    <div className="flex flex-wrap gap-3 text-[12px] leading-none">
                      <span className="px-3 py-2 rounded-full bg-[#1a1a1a] border border-[#2A2E33] text-[#9CA3AF]">→ Formato fiel</span>
                      <span className="px-3 py-2 rounded-full bg-[#1a1a1a] border border-[#2A2E33] text-[#9CA3AF]">→ Sin subidas</span>
                      <span className="px-3 py-2 rounded-full bg-[#1a1a1a] border border-[#2A2E33] text-[#9CA3AF]">→ Búsqueda integrada</span>
                    </div>
                  </div>
                  <div className="lg:col-span-5">
                    <div className="bg-[#1a1a1a] border border-[#2A2E33] rounded-[14px] p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[11px] tracking-[0.12em] uppercase font-semibold text-white">Cargar documento</h3>
                        <span className="text-[11px] text-[#6B7280]">PDF · DOCX · EPUB</span>
                      </div>
                      <label className="group block rounded-[12px] border border-dashed border-[#3A3E44] hover:border-[#6B7280] bg-[#0f0f0f] hover:bg-[#1a1a1a] transition-colors cursor-pointer p-8 text-center">
                        <div className="mx-auto w-9 h-9 rounded-full bg-white text-[#0f0f0f] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><path d="M12 16V4"/><path d="M8 8l4-4 4 4"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
                        </div>
                        <span className="block text-[14px] font-medium text-white">Arrastra o haz clic para cargar</span>
                        <span className="block text-[12px] text-[#6B7280] mt-1">Máx 50MB · Procesado en tu navegador</span>
                        <input type="file" accept={ACCEPT_ATTR} onChange={handleFileUpload} className="hidden" />
                      </label>
                      <p className="text-[11px] leading-[1.6] text-[#6B7280] mt-4">El documento se muestra tal cual es el original. Ideal para leer sin perder la maquetación.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Sin barra inferior - el CTA ya está en welcome asimétrico */}

      {/* Footer con enlaces internos para SEO */}
      <footer className="border-t border-[#2A2E33] px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#6B7280]">
          <span>© {new Date().getFullYear()} JustReadPDF — 100% local</span>
          <nav className="flex flex-wrap gap-4">
            <Link href="/about" className="hover:text-white transition-colors">About</Link>
            <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
            <Link href="/faq" className="hover:text-white transition-colors">FAQ</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
          </nav>
        </div>
      </footer>

      {/* Popup validación: documento sin texto */}
      <AnimatePresence>
        {emptyDoc && (
          <EmptyDocumentModal
            fileName={emptyDoc.fileName}
            detail={emptyDoc.detail}
            onClose={() => setEmptyDoc(null)}
            onSelectFile={(f) => { setEmptyDoc(null); processFile(f); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
