import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h > 0 ? h : null, m.toString().padStart(2, '0'), s.toString().padStart(2, '0')]
    .filter(Boolean)
    .join(':');
}

export function getTimeRemaining(current: number, total: number): string {
  if (!total) return '';
  const remaining = Math.max(0, total - current);
  return `Faltam ${formatTime(remaining)}`;
}

export function truncateFilename(name: string, limit: number = 20): string {
  if (name.length <= limit) return name;
  const ext = name.split('.').pop();
  return `${name.substring(0, limit - 5)}...${ext}`;
}
