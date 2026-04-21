import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Home, Compass, Library, User as UserIcon, Plus, Globe } from 'lucide-react';
import { cn } from '../lib/utils';
import { useApp } from '../context/AppContext';

export type View = 'home' | 'explore' | 'browser' | 'library' | 'profile';

interface NavigationProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onViewChange }) => {
  const { t } = useApp();
  const items = [
    { id: 'home', icon: Home, label: t.home },
    { id: 'explore', icon: Compass, label: t.explore },
    { id: 'browser', icon: Globe, label: t.browser },
    { id: 'library', icon: Library, label: t.library },
    { id: 'profile', icon: UserIcon, label: t.profile },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 glass z-40 pb-safe px-4 pt-2 pb-6">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as View)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 transition-all relative",
              currentView === item.id ? "text-[var(--color-accent)]" : "text-white/40"
            )}
          >
            {currentView === item.id && (
              <motion.div 
                layoutId="nav-active"
                className="absolute -top-1 w-8 h-1 bg-[var(--color-accent)] rounded-full shadow-[0_0_10px_rgba(255,78,0,0.5)]"
              />
            )}
            <item.icon className={cn("w-6 h-6", currentView === item.id && "fill-current")} />
            <span className="text-[10px] font-medium uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
