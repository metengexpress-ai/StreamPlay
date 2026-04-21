import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, FileVideo, Music, ChevronRight, CheckCircle2, Clock, File } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cn } from '../lib/utils';

interface DownloadModalProps {
  video: any;
  onClose: () => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({ video, onClose }) => {
  const { addDownload } = useApp();
  const [isTemporary, setIsTemporary] = useState(false);
  const [isDone, setIsDone] = useState(false);

  // Mock formats if not provided
  const formats = video.formats || [
    { quality: '1080p', format: 'mp4', size: '128.5 MB' },
    { quality: '720p', format: 'mp4', size: '45.2 MB' },
    { quality: '480p', format: 'mp4', size: '22.8 MB' },
    { quality: 'MP3', format: 'mp3', size: '4.6 MB' },
    { quality: 'File', format: 'file', size: 'Auto' }
  ];

  const handleStartDownload = (format: any) => {
    addDownload({
      title: video.title,
      url: video.url,
      format: format.format,
      size: format.size,
      isTemporary,
      type: format.quality
    });
    setIsDone(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4"
    >
      <motion.div 
        initial={{ y: 200 }}
        animate={{ y: 0 }}
        exit={{ y: 200 }}
        className="w-full max-w-lg glass rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden"
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-[var(--color-accent)]/20 rounded-2xl flex items-center justify-center">
                <Download className="w-6 h-6 text-[var(--color-accent)]" />
             </div>
             <div>
                <h3 className="font-bold text-lg">Download Center</h3>
                <p className="text-xs text-white/40 line-clamp-1">{video.title}</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {!isDone ? (
            <>
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                <div className="flex items-center gap-3">
                  <Clock className={cn("w-5 h-5", isTemporary ? "text-orange-500" : "text-white/20")} />
                  <div>
                    <div className="font-bold text-sm">Download Temporário</div>
                    <div className="text-[10px] text-white/40 uppercase tracking-widest">Apaga automaticamente após visualização</div>
                  </div>
                </div>
                <button 
                  onClick={() => setIsTemporary(!isTemporary)}
                  className={cn(
                    "w-12 h-6 rounded-full p-1 transition-all",
                    isTemporary ? "bg-[var(--color-accent)]" : "bg-white/10"
                  )}
                >
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full transition-all",
                    isTemporary ? "translate-x-6" : "translate-x-0"
                  )} />
                </button>
              </div>

              <div className="space-y-3">
                 <p className="text-xs font-bold uppercase tracking-widest text-white/20">Selecione o tipo de ficheiro</p>
                 {formats.map((f: any, i: number) => (
                    <button 
                      key={i}
                      onClick={() => handleStartDownload(f)}
                      className="w-full flex items-center justify-between p-4 glass rounded-2xl hover:bg-white/10 transition-all group active:scale-95"
                    >
                      <div className="flex items-center gap-4">
                        {f.format === 'mp3' ? (
                          <Music className="w-5 h-5 text-purple-400" />
                        ) : f.format === 'mp4' ? (
                          <FileVideo className="w-5 h-5 text-blue-400" />
                        ) : (
                          <File className="w-5 h-5 text-green-400" />
                        )}
                        <div className="text-left">
                          <div className="font-bold tracking-tight">{f.quality}</div>
                          <div className="text-[10px] text-white/40 uppercase tracking-widest">{f.format} • {f.size}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-all translate-x-0 group-hover:translate-x-1" />
                    </button>
                 ))}
              </div>
            </>
          ) : (
            <div className="py-12 flex flex-col items-center text-center space-y-6">
               <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(34,197,94,0.3)]">
                  <CheckCircle2 className="w-12 h-12 text-white" />
               </div>
               <div>
                  <h4 className="font-bold text-2xl">Download Adicionado!</h4>
                  <p className="text-sm text-white/40 mt-2">O download começou em segundo plano. Podes ver o progresso no gestor de downloads.</p>
               </div>
               <button 
                onClick={onClose}
                className="px-8 h-12 bg-white text-black font-bold rounded-xl hover:scale-105 transition-transform active:scale-95"
               >
                 OK, Entendido
               </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
