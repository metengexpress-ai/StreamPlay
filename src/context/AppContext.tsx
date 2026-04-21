import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, onSnapshot, doc, setDoc, deleteDoc, orderBy } from 'firebase/firestore';

export interface Video {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  type: 'local' | 'online';
  duration?: number;
  lastPosition?: number;
  description?: string;
  tags?: string[];
  filename?: string;
  createdAt?: string;
}

export interface DownloadItem {
  id: string;
  title: string;
  url: string;
  progress: number;
  status: 'downloading' | 'completed' | 'failed';
  format: 'mp4' | 'mp3' | 'file';
  size: string;
  isTemporary: boolean;
  type: string;
}

export interface VaultItem {
  id: string;
  title: string;
  url: string;
  type: 'video' | 'image';
  addedAt: string;
}

interface AppContextType {
  user: User | null;
  loading: boolean;
  activeVideo: Video | null;
  setActiveVideo: (video: Video | null) => void;
  history: Video[];
  playlists: any[];
  addToHistory: (video: Video, position: number) => Promise<void>;
  isOffline: boolean;
  language: 'pt' | 'en';
  setLanguage: (lang: 'pt' | 'en') => void;
  vaultLocked: boolean;
  unlockVault: (password: string) => boolean;
  lockVault: () => void;
  t: any;
  downloads: DownloadItem[];
  addDownload: (item: Omit<DownloadItem, 'id' | 'progress' | 'status'>) => void;
  removeDownload: (id: string) => void;
  vaultItems: VaultItem[];
  addToVault: (item: Omit<VaultItem, 'id' | 'addedAt'>) => Promise<void>;
}

const translations = {
  pt: {
    home: 'Início',
    explore: 'Explorar',
    browser: 'Navegador',
    library: 'Biblioteca',
    profile: 'Perfil',
    memoriaLocal: 'Memória Local',
    videosDetectados: 'vídeos detectados',
    importar: 'Importar',
    continuarVer: 'Continuar a Ver',
    historicoVazio: 'Nenhum histórico encontrado',
    baixarVideo: 'Baixar Vídeo',
    downloadConcluido: 'Download Concluído!',
  },
  en: {
    home: 'Home',
    explore: 'Explore',
    browser: 'Browser',
    library: 'Library',
    profile: 'Profile',
    memoriaLocal: 'Local Memory',
    videosDetectados: 'videos detected',
    importar: 'Import',
    continuarVer: 'Continue Watching',
    historicoVazio: 'No history found',
    baixarVideo: 'Download Video',
    downloadConcluido: 'Download Completed!',
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [history, setHistory] = useState<Video[]>([]);
  const [playlists, setPlaylists] = useState([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [language, setLanguage] = useState<'pt' | 'en'>('pt');
  const [vaultLocked, setVaultLocked] = useState(true);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);

  const t = translations[language];

  // Simulated background download progress
  useEffect(() => {
    const interval = setInterval(() => {
      setDownloads(prev => prev.map(dl => {
        if (dl.status === 'downloading') {
          const nextProgress = dl.progress + (Math.random() * 5);
          if (nextProgress >= 100) {
            return { ...dl, progress: 100, status: 'completed' };
          }
          return { ...dl, progress: nextProgress };
        }
        return dl;
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const addDownload = (item: Omit<DownloadItem, 'id' | 'progress' | 'status'>) => {
    const id = Math.random().toString(36).substring(7);
    setDownloads(prev => [...prev, { ...item, id, progress: 0, status: 'downloading' }]);
  };

  const removeDownload = (id: string) => {
    setDownloads(prev => prev.filter(dl => dl.id !== id));
  };

  const addToVault = async (item: Omit<VaultItem, 'id' | 'addedAt'>) => {
    if (!user) return;
    const id = Math.random().toString(36).substring(7);
    const newItem = { ...item, id, addedAt: new Date().toISOString() };
    
    // In a real app we'd save to Firestore
    const vaultDoc = doc(db, `users/${user.uid}/vault`, id);
    await setDoc(vaultDoc, newItem);
    setVaultItems(prev => [...prev, newItem]);
  };

  useEffect(() => {
    if (!user) {
      setVaultItems([]);
      return;
    }
    const vaultQuery = query(collection(db, `users/${user.uid}/vault`), orderBy('addedAt', 'desc'));
    const unsubscribeVault = onSnapshot(vaultQuery, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as any));
      setVaultItems(docs);
    });
    return () => unsubscribeVault();
  }, [user]);

  const unlockVault = (password: string) => {
    if (password === '1234') { // Secret password
      setVaultLocked(false);
      return true;
    }
    return false;
  };

  const lockVault = () => setVaultLocked(true);

  useEffect(() => {
    const handleStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
      unsubscribeAuth();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      setPlaylists([]);
      return;
    }

    const historyQuery = query(
      collection(db, `users/${user.uid}/history`),
      orderBy('watchedAt', 'desc')
    );

    const unsubscribeHistory = onSnapshot(historyQuery, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as any));
      setHistory(docs);
    });

    return () => unsubscribeHistory();
  }, [user]);

  const addToHistory = async (video: Video, position: number) => {
    if (!user) return;
    
    const historyDoc = doc(db, `users/${user.uid}/history`, video.id);
    await setDoc(historyDoc, {
      ...video,
      position,
      watchedAt: new Date().toISOString()
    }, { merge: true });
  };

  return (
    <AppContext.Provider value={{ 
      user, 
      loading, 
      activeVideo, 
      setActiveVideo, 
      history, 
      playlists,
      addToHistory,
      isOffline,
      language,
      setLanguage,
      vaultLocked,
      unlockVault,
      lockVault,
      t,
      downloads,
      addDownload,
      removeDownload,
      vaultItems,
      addToVault
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
