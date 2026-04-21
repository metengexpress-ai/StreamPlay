import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Search, Bell, Upload, History as HistoryIcon, 
  Settings, LogOut, ChevronRight, Play, Search as SearchIcon,
  WifiOff, Database, Cloud, Download, Lock, ShieldCheck, Activity, Languages
} from 'lucide-react';
import { AppProvider, useApp, Video } from './context/AppContext';
import { Navigation, View } from './components/Navigation';
import { VideoCard } from './components/VideoCard';
import { Player } from './components/Player';
import { ExploreFeed } from './components/ExploreFeed';
import { SearchOverlay } from './components/SearchOverlay';
import { BrowserView } from './components/BrowserView';
import { DownloadManager } from './components/DownloadManager';
import { signInWithGoogle, auth } from './lib/firebase';
import { cn, formatTime, getTimeRemaining } from './lib/utils';
import { LOCAL_VIDEOS } from './constants';

function MainContent() {
  const { 
    user, loading, activeVideo, setActiveVideo, history, isOffline, 
    language, setLanguage, vaultLocked, unlockVault, lockVault, t, 
    downloads, vaultItems, addToVault 
  } = useApp();
  const [currentView, setCurrentView] = useState<View>('home');
  const [showSearch, setShowSearch] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);
  const [showPinPad, setShowPinPad] = useState(false);
  const [pin, setPin] = useState('');

  const handleLogoTap = () => {
    setLogoTaps(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setShowPinPad(true);
        return 0;
      }
      return next;
    });
    setTimeout(() => setLogoTaps(0), 2000);
  };

  const handlePinSubmit = () => {
    if (unlockVault(pin)) {
      setShowPinPad(false);
      setPin('');
      alert('Cofre Desbloqueado!');
    } else {
      alert('Palavra-passe errada!');
      setPin('');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen flex flex-col items-center justify-center p-8 text-center space-y-8">
        <div className="atmosphere" />
        <div className="space-y-4">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(255,255,255,0.2)]">
            <Play className="w-10 h-10 text-black fill-black ml-1" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic">StreamPlay</h1>
          <p className="text-white/60 max-w-xs mx-auto">Assistir vídeos locais e online com sincronização em tempo real.</p>
        </div>
        
        <button 
          onClick={() => signInWithGoogle()}
          className="w-full max-w-xs h-14 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-105 transition-transform"
        >
          <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
          Entrar com Google
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col pt-safe">
      <div className="atmosphere" />
      
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 cursor-pointer" onClick={handleLogoTap}>
          {isOffline && <WifiOff className="w-4 h-4 text-orange-500" />}
          <h1 className="text-xl font-black tracking-widest uppercase italic text-[var(--color-accent)] pointer-events-none select-none">
            {currentView === 'home' ? 'StreamPlay' : currentView.toUpperCase()}
          </h1>
          {!vaultLocked && <ShieldCheck className="w-4 h-4 text-green-500 animate-pulse" />}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLanguage(language === 'pt' ? 'en' : 'pt')}
            className="p-2 glass rounded-full text-[10px] font-black uppercase"
          >
            {language}
          </button>
          <button 
            onClick={() => setShowDownloads(true)}
            className="p-2 glass rounded-full relative"
          >
            <Download className="w-5 h-5" />
            {downloads.filter(d => d.status === 'downloading').length > 0 && (
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-[var(--color-accent)] rounded-full animate-pulse border-2 border-[#0a0502]" />
            )}
          </button>
          <button 
            onClick={() => setShowSearch(true)}
            className="p-2 glass rounded-full"
          >
            <SearchIcon className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-full border-2 border-white/10 overflow-hidden">
            <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} alt="User" />
          </div>
        </div>
      </header>

      {/* Main View Area */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {currentView === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full overflow-y-auto px-6 pb-24 space-y-8"
            >
              {/* Stats Board Widget */}
              <div className="grid grid-cols-3 gap-3">
                <div className="glass p-4 rounded-3xl flex flex-col items-center justify-center text-center space-y-1">
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Tempo</span>
                  <span className="text-sm font-black">12.5h</span>
                </div>
                <div className="glass p-4 rounded-3xl flex flex-col items-center justify-center text-center space-y-1 border-t border-[var(--color-accent)]/20">
                  <Play className="w-4 h-4 text-[var(--color-accent)]" />
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Vídeos</span>
                  <span className="text-sm font-black">42</span>
                </div>
                <div className="glass p-4 rounded-3xl flex flex-col items-center justify-center text-center space-y-1">
                  <Download className="w-4 h-4 text-green-400" />
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Espaço</span>
                  <span className="text-sm font-black">2.4GB</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{t.memoriaLocal}</h2>
                  <p className="text-sm text-white/40">12 {t.videosDetectados} no telemóvel</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 glass rounded-xl text-xs font-bold uppercase tracking-wider text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-white transition-all active:scale-95">
                  <Upload className="w-4 h-4" /> {t.importar}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {LOCAL_VIDEOS.map((video) => (
                  <VideoCard 
                    key={video.id} 
                    video={video} 
                    onClick={() => setActiveVideo(video)} 
                  />
                ))}
              </div>

              {history.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold">{t.continuarVer}</h2>
                    <ChevronRight className="w-5 h-5 text-white/40" />
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                    {history.slice(0, 5).map((v) => (
                      <div key={v.id} className="min-w-[200px] shrink-0" onClick={() => setActiveVideo(v)}>
                        <VideoCard video={v} onClick={() => {}} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {currentView === 'explore' && (
            <motion.div 
              key="explore"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <ExploreFeed />
            </motion.div>
          )}

          {currentView === 'browser' && (
            <motion.div 
              key="browser"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <BrowserView />
            </motion.div>
          )}

          {currentView === 'library' && (
            <motion.div 
              key="library"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full overflow-y-auto px-6 pb-24 space-y-6"
            >
              <div className="grid grid-cols-2 gap-4 text-center">
                <button className="glass p-6 rounded-3xl flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                    <HistoryIcon className="w-6 h-6 text-[var(--color-accent)]" />
                  </div>
                  <span className="text-sm font-bold">Histórico</span>
                </button>
                <button className="glass p-6 rounded-3xl flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                    <Database className="w-6 h-6 text-[var(--color-accent)]" />
                  </div>
                  <span className="text-sm font-bold">Playlists</span>
                </button>
                <button className="glass p-6 rounded-3xl flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                    <Download className="w-6 h-6 text-[var(--color-accent)]" />
                  </div>
                  <span className="text-sm font-bold">Downloads</span>
                </button>
                <button className="glass p-6 rounded-3xl flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                    <Cloud className="w-6 h-6 text-[var(--color-accent)]" />
                  </div>
                  <span className="text-sm font-bold">Sincronização</span>
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <HistoryIcon className="w-5 h-5 text-[var(--color-accent)]" /> Histórico Recente
                  </h2>
                </div>
                <div className="space-y-4">
                  {history.map((v) => (
                    <div 
                      key={v.id} 
                      className="flex items-center gap-4 p-2 glass rounded-2xl cursor-pointer hover:bg-white/5 transition-colors"
                      onClick={() => setActiveVideo(v)}
                    >
                      <img src={v.thumbnail} className="w-24 aspect-video rounded-lg object-cover" />
                      <div className="flex-1">
                        <h4 className="font-bold text-sm line-clamp-1">{v.title}</h4>
                        <p className="text-xs text-white/40">{formatTime(v.lastPosition || 0)} assistidos</p>
                      </div>
                    </div>
                  ))}
                  {history.length === 0 && (
                    <div className="text-center py-12 text-white/20 uppercase tracking-widest text-xs font-bold">
                      {t.historicoVazio}
                    </div>
                  )}
                </div>
              </div>

              {!vaultLocked && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-green-400">
                      <ShieldCheck className="w-5 h-5" /> Cofre Privado
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {vaultItems.map((item) => (
                      <div key={item.id} className="glass aspect-square rounded-3xl overflow-hidden relative group">
                        <img src={item.url} className="w-full h-full object-cover" alt="" />
                        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                          <p className="text-[10px] font-bold truncate">{item.title}</p>
                          <p className="text-[8px] text-white/40 uppercase tracking-widest">{item.type}</p>
                        </div>
                        {item.type === 'video' && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <Play className="w-8 h-8 text-white fill-white" />
                          </div>
                        )}
                      </div>
                    ))}
                    {vaultItems.length === 0 && (
                      <div className="col-span-2 py-12 glass rounded-3xl text-center text-white/20 text-[10px] font-bold uppercase tracking-widest">
                        O cofre está vazio
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {currentView === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="h-full overflow-y-auto px-8 pb-24 flex flex-col items-center"
            >
              <div className="relative mt-8">
                <div className="w-32 h-32 rounded-[2.5rem] border-4 border-[var(--color-accent)] p-1 overflow-hidden">
                  <img src={user.photoURL || ''} alt="" className="w-full h-full object-cover rounded-[2.2rem]" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[var(--color-accent)] rounded-full flex items-center justify-center border-4 border-[#0a0502]">
                  <Settings className="w-4 h-4" />
                </div>
              </div>

              <h2 className="mt-6 text-2xl font-black">{user.displayName}</h2>
              <p className="text-white/40 text-sm">{user.email}</p>

              <div className="w-full mt-12 space-y-4">
                <div className="w-full h-16 glass rounded-2xl px-6 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <Languages className="w-5 h-5 text-blue-400" />
                    <span className="font-bold">Idioma / Language</span>
                  </div>
                  <select 
                    value={language} 
                    onChange={(e) => setLanguage(e.target.value as 'pt' | 'en')}
                    className="bg-transparent text-sm font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="pt">Português</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <button className="w-full h-16 glass rounded-2xl px-6 flex items-center justify-between group">
                  <span className="font-bold">Privacidade</span>
                  <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
                </button>
                <button className="w-full h-16 glass rounded-2xl px-6 flex items-center justify-between group">
                  <span className="font-bold">Definições do Player</span>
                  <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white transition-colors" />
                </button>
                <button className="w-full h-16 glass rounded-2xl px-6 flex items-center justify-between group text-red-500">
                  <span className="font-bold">Eliminar Dados Locais</span>
                </button>
                <button 
                  onClick={() => auth.signOut()}
                  className="w-full h-16 glass rounded-2xl px-6 flex items-center gap-3 text-white/60 hover:text-white transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-bold">Sair da Conta</span>
                </button>
              </div>

              <p className="mt-12 text-[10px] text-white/20 uppercase tracking-[0.3em]">StreamPlay Mobile v1.0.0</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Video Player Integration */}
      <AnimatePresence>
        {activeVideo && (
          <Player 
            video={activeVideo} 
            onClose={() => setActiveVideo(null)} 
          />
        )}
      </AnimatePresence>

      {/* Search Overlay Integration */}
      <AnimatePresence>
        {showSearch && (
          <SearchOverlay onClose={() => setShowSearch(false)} />
        )}
      </AnimatePresence>

      {/* Download Manager Integration */}
      <AnimatePresence>
        {showDownloads && (
          <DownloadManager onClose={() => setShowDownloads(false)} />
        )}
      </AnimatePresence>

      {/* PIN Pad Modal (Hidden Password) */}
      <AnimatePresence>
        {showPinPad && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-8"
          >
            <div className="w-full max-w-xs space-y-8 text-center">
              <div className="w-20 h-20 bg-[var(--color-accent)]/20 rounded-3xl flex items-center justify-center mx-auto">
                <Lock className="w-10 h-10 text-[var(--color-accent)]" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold uppercase tracking-[0.2em]">Cofre Privado</h3>
                <p className="text-xs text-white/40">Introduza a palavra-passe secreta</p>
              </div>
              
              <div className="flex justify-center gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={cn(
                    "w-4 h-4 rounded-full border-2 border-white/20 transition-all",
                    pin.length >= i && "bg-[var(--color-accent)] border-[var(--color-accent)] scale-125 shadow-[0_0_15px_rgba(255,78,0,0.5)]"
                  )} />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => (
                  <button 
                    key={n}
                    onClick={() => pin.length < 4 && setPin(prev => prev + n)}
                    className="aspect-square glass rounded-2xl text-xl font-black hover:bg-white/10 active:scale-95 transition-all"
                  >
                    {n}
                  </button>
                ))}
                <button 
                  onClick={() => setPin('')}
                  className="aspect-square glass rounded-2xl flex items-center justify-center hover:bg-red-500/20 active:scale-95 transition-all"
                >
                  <Lock className="w-6 h-6 text-red-500" />
                </button>
                <button 
                  onClick={handlePinSubmit}
                  className="aspect-square bg-white rounded-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
                >
                  <ChevronRight className="w-8 h-8 text-black" />
                </button>
              </div>

              <button 
                onClick={() => { setShowPinPad(false); setPin(''); }}
                className="text-xs font-bold uppercase tracking-widest text-white/20 hover:text-white pt-4"
              >
                Cancelar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Navigation currentView={currentView} onViewChange={setCurrentView} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
