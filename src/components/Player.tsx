import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize, 
  RotateCcw, RotateCw, X, Sun, Volume1,
  Settings, PictureInPicture as Pip, Subtitles
} from 'lucide-react';
import { cn, formatTime } from '../lib/utils';
import { Video, useApp } from '../context/AppContext';

interface PlayerProps {
  video: Video;
  onClose: () => void;
}

export const Player: React.FC<PlayerProps> = ({ video, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { addToHistory } = useApp();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [brightness, setBrightness] = useState(100);
  
  // Gesture states
  const [gestureType, setGestureType] = useState<'volume' | 'brightness' | 'none'>('none');
  const [gestureValue, setGestureValue] = useState(0);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const hideControls = () => {
      if (isPlaying) {
        setShowControls(false);
      }
    };

    if (showControls) {
      timeout = setTimeout(hideControls, 3000);
    }

    return () => clearTimeout(timeout);
  }, [showControls, isPlaying]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.currentTime % 5 === 0) {
        addToHistory(video, videoRef.current.currentTime);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      if (video.lastPosition) {
        videoRef.current.currentTime = video.lastPosition;
      }
    }
  };

  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const togglePip = async () => {
    if (videoRef.current && document.pictureInPictureEnabled) {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await videoRef.current.requestPictureInPicture();
        }
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handlePan = (event: any, info: any) => {
    setShowControls(true);
    const { x, y } = info.offset;
    const { width } = containerRef.current?.getBoundingClientRect() || { width: 0 };
    
    // Left side for brightness, right side for volume
    const isLeft = info.point.x < width / 2;
    
    if (Math.abs(y) > Math.abs(x)) {
      if (isLeft) {
        setGestureType('brightness');
        const newBrightness = Math.max(0, Math.min(200, brightness - y / 2));
        setBrightness(newBrightness);
        setGestureValue(newBrightness);
      } else {
        setGestureType('volume');
        const newVolume = Math.max(0, Math.min(1, volume - y / 500));
        setVolume(newVolume);
        setGestureValue(newVolume * 100);
        if (videoRef.current) videoRef.current.volume = newVolume;
      }
    }
  };

  return (
    <motion.div 
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden"
      style={{ filter: `brightness(${brightness}%)` }}
      onMouseMove={() => setShowControls(true)}
      onClick={() => setShowControls(true)}
    >
      <video
        ref={videoRef}
        src={video.url}
        className="w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onClick={togglePlay}
        playsInline
      />

      {/* Gesture Visualization Overlay */}
      <AnimatePresence>
        {gestureType !== 'none' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            onAnimationComplete={() => setTimeout(() => setGestureType('none'), 500)}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/50 backdrop-blur-md p-6 rounded-3xl flex flex-col items-center gap-4 border border-white/10"
          >
            {gestureType === 'volume' ? <Volume2 className="w-8 h-8 text-white" /> : <Sun className="w-8 h-8 text-white" />}
            <div className="w-1 h-32 bg-white/20 rounded-full relative overflow-hidden">
              <motion.div 
                className="absolute bottom-0 left-0 right-0 bg-white"
                style={{ height: `${gestureType === 'volume' ? volume * 100 : brightness / 2}%` }}
              />
            </div>
            <span className="text-sm font-bold">{Math.round(gestureType === 'volume' ? volume * 100 : brightness / 2)}%</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Controls */}
      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent pt-12"
          >
            <div className="flex items-center gap-4">
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
              <div>
                <h1 className="font-bold text-lg line-clamp-1">{video.title}</h1>
                <p className="text-white/50 text-sm">{video.type === 'local' ? 'Local Video' : 'Online Stream'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={togglePip} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Pip className="w-5 h-5" />
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Center Controls (Play/Pause/Skip) */}
      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 flex items-center justify-center gap-12 pointer-events-none"
          >
            <button 
              onClick={(e) => { e.stopPropagation(); skip(-10); }}
              className="p-4 bg-black/20 backdrop-blur-sm rounded-full pointer-events-auto hover:bg-white/20 transition-colors"
            >
              <RotateCcw className="w-8 h-8" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); togglePlay(); }}
              className="p-6 bg-white rounded-full pointer-events-auto hover:scale-110 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.3)]"
            >
              {isPlaying ? <Pause className="w-10 h-10 text-black fill-black" /> : <Play className="w-10 h-10 text-black fill-black ml-1" />}
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); skip(10); }}
              className="p-4 bg-black/20 backdrop-blur-sm rounded-full pointer-events-auto hover:bg-white/20 transition-colors"
            >
              <RotateCw className="w-8 h-8" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Controls */}
      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-0 left-0 right-0 p-6 space-y-4 bg-gradient-to-t from-black/80 to-transparent pb-10"
          >
            {/* Timeline */}
            <div className="space-y-1">
              <div 
                className="h-1 w-full bg-white/20 rounded-full cursor-pointer group relative"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = (e.clientX - rect.left) / rect.width;
                  if (videoRef.current) videoRef.current.currentTime = percent * duration;
                }}
              >
                <div 
                  className="absolute top-0 left-0 h-full bg-[var(--color-accent)] rounded-full"
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
                <div 
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[var(--color-accent)] rounded-full scale-0 group-hover:scale-100 transition-transform shadow-[0_0_10px_rgba(255,78,0,0.5)]"
                  style={{ left: `${(currentTime / duration) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-mono text-white/60">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <div className="w-24 h-1 bg-white/20 rounded-full relative overflow-hidden hidden sm:block">
                  <div className="absolute top-0 left-0 h-full bg-white" style={{ width: `${volume * 100}%` }} />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Subtitles className="w-5 h-5" />
                </button>
                <button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Maximize className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
