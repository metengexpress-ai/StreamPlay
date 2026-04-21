import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, SlidersHorizontal, ArrowUpAz, Clock, Hourglass, Filter } from 'lucide-react';
import { Video, useApp } from '../context/AppContext';
import { LOCAL_VIDEOS, EXPLORE_VIDEOS } from '../constants';
import { VideoCard } from './VideoCard';
import { cn } from '../lib/utils';

interface SearchOverlayProps {
  onClose: () => void;
}

type SortType = 'name' | 'newest' | 'duration';
type FilterType = 'all' | 'local' | 'online';

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ onClose }) => {
  const { setActiveVideo } = useApp();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortType>('newest');
  const [filter, setFilter] = useState<FilterType>('all');
  const [showFilters, setShowFilters] = useState(false);

  const allVideos = useMemo(() => [...LOCAL_VIDEOS, ...EXPLORE_VIDEOS], []);

  const results = useMemo(() => {
    let filtered = allVideos.filter(video => {
      const searchStr = `${video.title} ${video.description || ''} ${video.tags?.join(' ') || ''} ${video.filename || ''}`.toLowerCase();
      const matchesQuery = searchStr.includes(query.toLowerCase());
      const matchesFilter = filter === 'all' || video.type === filter;
      return matchesQuery && matchesFilter;
    });

    return filtered.sort((a, b) => {
      if (sort === 'name') return a.title.localeCompare(b.title);
      if (sort === 'duration') return (b.duration || 0) - (a.duration || 0);
      if (sort === 'newest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      return 0;
    });
  }, [query, sort, filter, allVideos]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] glass flex flex-col"
    >
      <div className="p-6 bg-[#0a0502]/80 backdrop-blur-3xl space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input 
              autoFocus
              type="text"
              placeholder="Pesquisar vídeos, tags ou ficheiros..."
              className="w-full h-12 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 text-sm focus:outline-none focus:border-[var(--color-accent)] transition-colors"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={onClose}
            className="p-3 glass rounded-2xl hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-2 rounded-xl flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all",
              showFilters ? "bg-[var(--color-accent)] text-white" : "glass text-white/40"
            )}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Opções
          </button>
          
          <div className="h-6 w-[1px] bg-white/10 mx-2" />

          {['all', 'local', 'online'].map((t) => (
            <button 
              key={t}
              onClick={() => setFilter(t as FilterType)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                filter === t ? "bg-white text-black" : "glass text-white/40"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-4 pt-2">
                <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Ordenar por:</span>
                <div className="flex gap-2">
                  {[
                    { id: 'newest', icon: Clock, label: 'Recentes' },
                    { id: 'name', icon: ArrowUpAz, label: 'A-Z' },
                    { id: 'duration', icon: Hourglass, label: 'Duração' },
                  ].map((s) => (
                    <button 
                      key={s.id}
                      onClick={() => setSort(s.id as SortType)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                        sort === s.id ? "text-[var(--color-accent)]" : "text-white/40 hover:text-white"
                      )}
                    >
                      <s.icon className="w-3 h-3" />
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pb-32">
        {results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((video) => (
              <div key={video.id} onClick={onClose}>
                <VideoCard 
                  video={video} 
                  onClick={() => setActiveVideo(video)} 
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-20">
            <Search className="w-16 h-16" />
            <p className="text-sm font-bold uppercase tracking-[0.2em]">Nenhum vídeo encontrado</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
