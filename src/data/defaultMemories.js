import { apiUrl } from '../utils/api';

const MEMORY_TILTS = [-2.2, 1.8, -1.4, 2.1, -1.8, 1.5, -2.4, 1.9, -1.2, 2.3];

export const DEFAULT_MEMORIES = Array.from({ length: 20 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    id: `memory-${num}`,
    image: apiUrl(`/api/private/media/memories/memory-${num}.jpg`),
    caption: `Memory ${num}`,
    subtitle: 'Our Little Universe',
    tilt: MEMORY_TILTS[idx % MEMORY_TILTS.length],
    isDefaultMemory: true,
  };
});
