import React from 'react';
import { motion } from 'motion/react';
import { Play, Clock, MoreVertical, Heart } from 'lucide-react';
import { Video, useApp } from '../context/AppContext';
import { formatTime } from '../lib/utils';

interface VideoCardProps {
  video: Video;
  onClick: () => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="glass rounded-2xl overflow-hidden group cursor-pointer"
      onClick={onClick}
    >
      <div className="aspect-video relative overflow-hidden">
        <img 
          src={video.thumbnail || `https://picsum.photos/seed/${video.id}/400/225`} 
          alt={video.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
            <Play className="w-6 h-6 text-black fill-black ml-1" />
          </div>
        </div>
        {video.duration && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/60 backdrop-blur-md rounded text-[10px] font-mono">
            {formatTime(video.duration)}
          </div>
        )}
        {video.lastPosition && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div 
              className="h-full bg-[var(--color-accent)]" 
              style={{ width: `${(video.lastPosition / (video.duration || 1)) * 100}%` }} 
            />
          </div>
        )}
      </div>
      <div className="p-4 flex items-start justify-between gap-2">
        <div className="space-y-1">
          <h3 className="font-semibold text-sm line-clamp-2 leading-tight">{video.title}</h3>
          <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
            <span>{video.type}</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Just now</span>
          </div>
        </div>
        <button className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <MoreVertical className="w-4 h-4 text-white/40" />
        </button>
      </div>
    </motion.div>
  );
};
