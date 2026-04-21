import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Globe, ChevronLeft, ChevronRight, RotateCcw, Download, PlusCircle, ExternalLink, Play } from 'lucide-react';
import { cn } from '../lib/utils';
import axios from 'axios';
import { DownloadModal } from './DownloadModal';

export const BrowserView: React.FC = () => {
  const [url, setUrl] = useState('');
  const [currentUrl, setCurrentUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [detectedVideos, setDetectedVideos] = useState<any[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'detector' | 'live'>('detector');

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!url) return;
    
    let targetUrl = url;
    if (!url.startsWith('http')) {
      targetUrl = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
    }

    setLoading(true);
    setDetectedVideos([]);
    setCurrentUrl(targetUrl);

    try {
      // Direct file detection logic for the input URL itself
      const ext = targetUrl.split('.').pop()?.toLowerCase();
      const downloadExtensions = ['mp4', 'mp3', 'exe', 'zip', 'apk', 'dmg', 'deb', 'msi', 'pdf'];
      if (ext && downloadExtensions.includes(ext)) {
        setDetectedVideos([{
           title: targetUrl.split('/').pop() || 'Ficheiro Direto',
           url: targetUrl,
           type: 'online',
           source: 'url',
           format: ext,
           quality: 'Direct'
        }]);
      }

      // If it's a website (not a direct download), try to scrape
      if (targetUrl.startsWith('http') && !targetUrl.includes('google.com/search') && !targetUrl.includes('.exe') && !targetUrl.includes('.zip')) {
        const response = await axios.post('/api/scrape', { url: targetUrl });
        setDetectedVideos(prev => [...prev, ...response.data.videos]);
      }
    } catch (error) {
      console.error("Browser error:", error);
    } finally {
      setLoading(false);
    }
  };

  const commonSites = [
    { name: 'Google', url: 'https://google.com', icon: 'https://www.google.com/favicon.ico' },
    { name: 'YouTube', url: 'https://youtube.com', icon: 'https://www.youtube.com/favicon.ico' },
    { name: 'Vimeo', url: 'https://vimeo.com', icon: 'https://vimeo.com/favicon.ico' },
    { name: 'DailyMotion', url: 'https://dailymotion.com', icon: 'https://www.dailymotion.com/favicon.ico' },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Browser Bar */}
      <div className="p-4 glass border-b border-white/10 space-y-4">
        <form onSubmit={handleSearch} className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input 
              type="text"
              placeholder="Pesquisar site ou introduzir URL..."
              className="w-full h-12 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-all"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <button type="submit" className="p-3 bg-[var(--color-accent)] text-white rounded-2xl">
            <Search className="w-5 h-5" />
          </button>
        </form>

        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-6">
              <ChevronLeft className="w-5 h-5 text-white/20" />
              <ChevronRight className="w-5 h-5 text-white/20" />
              <RotateCcw className="w-4 h-4 text-white/40 cursor-pointer" onClick={handleSearch} />
           </div>
           
           <div className="flex gap-2">
              <button 
                onClick={() => setViewMode('detector')}
                className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all",
                  viewMode === 'detector' ? "bg-white text-black" : "glass text-white/40"
                )}
              >
                Detetor
              </button>
              <button 
                onClick={() => setViewMode('live')}
                className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all",
                  viewMode === 'live' ? "bg-white text-black" : "glass text-white/40"
                )}
              >
                Live
              </button>
           </div>
        </div>
      </div>

      {/* Browser Content */}
      <div className="flex-1 overflow-hidden relative">
        <div className="absolute inset-0 overflow-y-auto p-6 space-y-8">
          {!currentUrl && (
            <div className="space-y-8">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-white/20 mb-4">Sites Populares</h3>
                <div className="grid grid-cols-4 gap-4">
                  {commonSites.map((site) => (
                    <button 
                      key={site.name}
                      onClick={() => { setUrl(site.url); handleSearch(); }}
                      className="flex flex-col items-center gap-2 group"
                    >
                      <div className="w-14 h-14 glass rounded-2xl flex items-center justify-center group-hover:bg-white/10 transition-all">
                        <img src={site.icon} className="w-6 h-6 grayscale group-hover:grayscale-0 transition-all" alt="" />
                      </div>
                      <span className="text-[10px] font-medium opacity-60">{site.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass p-6 rounded-3xl border-dashed border-white/10 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                    <Download className="w-8 h-8 text-[var(--color-accent)]" />
                </div>
                <div className="space-y-1">
                    <h4 className="font-bold">Downloader Universal</h4>
                    <p className="text-xs text-white/40">Introduza qualquer URL para detetar e baixar vídeos em MP4 ou áudio em MP3.</p>
                </div>
              </div>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-20 animate-pulse space-y-4">
                <div className="w-12 h-12 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-bold uppercase tracking-widest text-white/40">A carregar conteúdo...</p>
            </div>
          )}

          {currentUrl && !loading && (
            <div className="h-full space-y-6">
              {viewMode === 'live' ? (
                <div className="w-full h-full bg-white rounded-3xl overflow-hidden border border-white/10 relative min-h-[400px]">
                  <iframe 
                    src={currentUrl} 
                    className="w-full h-full border-none"
                    title="StreamPlay Browser"
                  />
                  <button 
                    onClick={() => setViewMode('detector')}
                    className="absolute bottom-6 right-6 px-6 h-12 bg-[var(--color-accent)] text-white font-bold rounded-2xl shadow-[0_0_30px_rgba(255,78,0,0.5)] active:scale-95"
                  >
                    Regressar ao Detetor
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <h3 className="font-bold flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[var(--color-accent)]" /> Resultados
                    </h3>
                    <button onClick={() => setCurrentUrl('')} className="text-xs text-white/40 hover:text-white underline">Limpar Navegador</button>
                  </div>

                  {detectedVideos.length > 0 ? (
                    <div className="space-y-4">
                        <p className="text-sm font-bold text-green-400 flex items-center gap-2">
                          <PlusCircle className="w-4 h-4" /> {detectedVideos.length} Ficheiros detetados
                        </p>
                        <div className="grid grid-cols-1 gap-3">
                          {detectedVideos.map((v, i) => (
                              <div key={i} className="glass p-4 rounded-2xl flex items-center justify-between group">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center shrink-0">
                                      {v.isYouTube ? <Download className="w-5 h-5 text-red-500" /> : <Play className="w-5 h-5 text-blue-500" />}
                                    </div>
                                    <div className="truncate">
                                      <h4 className="font-bold text-sm truncate">{v.title}</h4>
                                      <p className="text-[10px] text-white/40 truncate">{v.url}</p>
                                    </div>
                                </div>
                                <button 
                                  onClick={() => setSelectedVideo(v)}
                                  className="ml-4 p-3 bg-[var(--color-accent)] text-white rounded-xl shadow-[0_0_20px_rgba(255,78,0,0.3)] hover:scale-105 transition-transform"
                                >
                                    <Download className="w-5 h-5" />
                                </button>
                              </div>
                          ))}
                        </div>
                    </div>
                  ) : (
                    <div className="py-20 border border-white/5 rounded-3xl flex flex-col items-center space-y-4">
                        <ExternalLink className="w-12 h-12 text-white/10" />
                        <div className="text-center">
                          <p className="text-sm font-bold">Nenhum ficheiro detetado diretamente</p>
                          <p className="text-xs text-white/40 italic">O detetor funciona melhor com links diretos ou sites de media.</p>
                        </div>
                        <div className="flex gap-4">
                          <button onClick={() => setViewMode('live')} className="px-6 py-2 bg-white text-black rounded-xl text-xs font-bold uppercase tracking-widest mt-4">Alternar para LIVE</button>
                          <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="px-6 py-2 glass rounded-xl text-xs font-bold uppercase tracking-widest mt-4">Abrir Externo</a>
                        </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedVideo && (
          <DownloadModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};
