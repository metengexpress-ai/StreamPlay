import { Video } from './context/AppContext';

export const LOCAL_VIDEOS: Video[] = [
  {
    id: 'local1',
    title: 'Family Trip to the Beach.mp4',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-coming-to-the-shore-line-1562-large.mp4',
    thumbnail: 'https://picsum.photos/seed/beach/400/225',
    type: 'local',
    duration: 124,
    description: 'Vacation memories at the sunny beach with family.',
    tags: ['family', 'vacation', 'beach', 'summer'],
    filename: 'beach_trip_2024.mp4',
    createdAt: '2024-07-15T10:00:00Z'
  },
  {
    id: 'local2',
    title: 'Skateboarding Tricks 2024.mp4',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-skateboarding-on-a-sunny-day-34442-large.mp4',
    thumbnail: 'https://picsum.photos/seed/skate/400/225',
    type: 'local',
    duration: 45,
    description: 'Practicing kickflips and grinds at the local park.',
    tags: ['skate', 'sport', 'skills', 'park'],
    filename: 'skate_sess_01.mp4',
    createdAt: '2024-08-20T16:30:00Z'
  }
];

export const EXPLORE_VIDEOS: Video[] = [
  {
    id: 'exp1',
    title: 'Cinematic Landscape Drone Shot',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-beautiful-landscape-of-mountains-seen-from-above-4458-large.mp4',
    thumbnail: 'https://picsum.photos/seed/view1/600/1000',
    type: 'online',
    description: 'Breathtaking mountain views captured from a professional drone.',
    tags: ['nature', 'drone', 'cinematic', 'mountains'],
    createdAt: '2024-01-10T12:00:00Z'
  },
  {
    id: 'exp2',
    title: 'Modern Abstract Visuals',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-set-of-abstract-geometric-shapes-4475-large.mp4',
    thumbnail: 'https://picsum.photos/seed/view2/600/1000',
    type: 'online',
    description: 'Mesmerizing abstract geometric patterns in motion.',
    tags: ['abstract', 'visuals', 'art', 'loop'],
    createdAt: '2024-02-15T09:00:00Z'
  },
  {
    id: 'exp3',
    title: 'Deep Ocean Life',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-under-the-blue-ocean-water-view-from-below-2391-large.mp4',
    thumbnail: 'https://picsum.photos/seed/view3/600/1000',
    type: 'online',
    description: 'Exploring the depths of the blue ocean and its marine life.',
    tags: ['ocean', 'marine', 'underwater', 'nature'],
    createdAt: '2024-03-05T14:45:00Z'
  }
];
