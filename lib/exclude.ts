import type { ExcludedSong, Song } from '@/types/api';

export function toExcluded(song: Song): ExcludedSong {
  return { title: song.title, artist: song.artist };
}

export function dedupeExcluded(list: ExcludedSong[]): ExcludedSong[] {
  const seen = new Set<string>();
  const result: ExcludedSong[] = [];
  for (const item of list) {
    const key = `${item.title.toLowerCase()}::${item.artist.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}
