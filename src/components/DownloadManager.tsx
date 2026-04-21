import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Trash2, CheckCircle2, Clock, FileText, Music, Play, AlertCircle } from 'lucide-react';
import { useApp, DownloadItem } from '../context/AppContext';
import { cn } from '../lib/utils';

interface DownloadManagerProps {
  onClose: () => void;
}

export const DownloadManager: React.FC<DownloadManagerProps> = ({ onClose }) => {
  const { downloads, removeDownload, t } = useApp();

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="fixed inset-0 z-[80] glass backdrop-blur-3xl flex flex-col pt-safe"
    >
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <Download className="w-6 h-6 text-[var(--color-accent)]" />
          <h2 className="text-xl font-bold uppercase tracking-widest">Gestor de Downloads</h2>
        </div>
        <button onClick={onClose} className="p-3 glass rounded-2xl">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {downloads.length > 0 ? (
          downloads.map((dl) => (
            <div key={dl.id} className="glass p-4 rounded-3xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center shrink-0">
                    {dl.format === 'mp3' ? (
                      <Music className="w-6 h-6 text-purple-400" />
                    ) : dl.format === 'mp4' ? (
                      <Play className="w-6 h-6 text-blue-400" />
                    ) : (
                      <FileText className="w-6 h-6 text-green-400" />
                    )}
                  </div>
                  <div className="truncate">
                    <h4 className="font-bold text-sm truncate">{dl.title}</h4>
                    <div className="hidden sm:block text-[10px] text-white/40 truncate">{dl.url}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] px-2 py-0.5 bg-white/5 rounded-full font-mono">
                        {dl.format.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-white/40">{dl.size}</span>
                      {dl.isTemporary && (
                        <span className="text-[10px] flex items-center gap-1 text-orange-400">
                          <Clock className="w-2 h-2" /> Temporário
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => removeDownload(dl.id)}
                  className="p-2 hover:bg-red-500/10 text-white/20 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className={cn(
                    "flex items-center gap-2",
                    dl.status === 'completed' ? "text-green-400" : "text-[var(--color-accent)] animate-pulse"
                  )}>
                    {dl.status === 'completed' ? (
                      <> <CheckCircle2 className="w-3 h-3" /> Concluído </>
                    ) : (
                      <> <Clock className="w-3 h-3" /> Ativo </>
                    )}
                  </span>
                  <span>{Math.round(dl.progress)}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${dl.progress}%` }}
                    className={cn(
                      "h-full transition-all duration-500",
                      dl.status === 'completed' ? "bg-green-500" : "bg-[var(--color-accent)] shadow-[0_0_10px_rgba(255,78,0,0.5)]"
                    )}
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-20">
            <Download className="w-16 h-16" />
            <p className="text-sm font-bold uppercase tracking-[0.2em]">Sem downloads ativos</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
