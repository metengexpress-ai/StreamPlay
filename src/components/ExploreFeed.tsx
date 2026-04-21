import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Share2, Play, Pause, Music2 } from 'lucide-react';
import { Video, useApp } from '../context/AppContext';
import { EXPLORE_VIDEOS } from '../constants';

export const ExploreFeed: React.FC = () => {
  const { setActiveVideo } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);

  return (
    <div className="h-full snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
      {EXPLORE_VIDEOS.map((video, idx) => (
        <div key={video.id} className="h-full w-full snap-start relative">
          <img 
            src={video.thumbnail} 
            alt={video.title} 
            className="w-full h-full object-cover opacity-60 blur-lg scale-110"
            referrerPolicy="no-referrer"
          />
          <div 
            className="absolute inset-0 flex flex-col items-center justify-center p-6 cursor-pointer"
            onClick={() => setActiveVideo(video)}
          >
            <div className="w-full max-w-sm aspect-[9/16] glass rounded-[2.5rem] overflow-hidden relative shadow-2xl">
              <video 
                src={video.url} 
                className="w-full h-full object-cover"
                loop
                muted
                autoPlay
                playsInline
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6">
                <div className="flex justify-between items-end">
                  <div className="flex-1 space-y-2">
                    <h3 className="font-bold text-lg">@{video.title.split(' ')[0].toLowerCase()}</h3>
                    <p className="text-sm opacity-80 line-clamp-2">{video.title}</p>
                    <div className="flex items-center gap-2">
                      <Music2 className="w-4 h-4 animate-pulse" />
                      <span className="text-xs">Original Audio • Modern Beats</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-6 items-center">
                    <div className="flex flex-col items-center gap-1">
                      <div className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all">
                        <Heart className="w-6 h-6 fill-white" />
                      </div>
                      <span className="text-xs font-bold font-mono">24.5k</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all">
                        <MessageCircle className="w-6 h-6 fill-white" />
                      </div>
                      <span className="text-xs font-bold font-mono">1.2k</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="p-3 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 transition-all">
                        <Share2 className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold font-mono">850</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
