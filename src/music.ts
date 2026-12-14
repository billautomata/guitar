export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// Standard tuning, high E (top row) to low E (bottom row)
export const TUNING = [4, 11, 7, 2, 9, 4];
export const STRING_NAMES = ['e', 'B', 'G', 'D', 'A', 'E'];
export const FRETS = 15;

export const SCALES: Record<string, number[]> = {
  'Major': [0, 2, 4, 5, 7, 9, 11],
  'Natural Minor': [0, 2, 3, 5, 7, 8, 10],
  'Major Pentatonic': [0, 2, 4, 7, 9],
  'Minor Pentatonic': [0, 3, 5, 7, 10],
  'Blues': [0, 3, 5, 6, 7, 10],
};

const CHORDS: [string, number[]][] = [
  ['', [0, 4, 7]], ['m', [0, 3, 7]], ['5', [0, 7]], ['dim', [0, 3, 6]], ['aug', [0, 4, 8]],
  ['sus2', [0, 2, 7]], ['sus4', [0, 5, 7]], ['7', [0, 4, 7, 10]], ['maj7', [0, 4, 7, 11]],
  ['m7', [0, 3, 7, 10]], ['m7b5', [0, 3, 6, 10]], ['dim7', [0, 3, 6, 9]], ['6', [0, 4, 7, 9]],
  ['m6', [0, 3, 7, 9]], ['add9', [0, 2, 4, 7]], ['madd9', [0, 2, 3, 7]], ['9', [0, 2, 4, 7, 10]],
  ['maj9', [0, 2, 4, 7, 11]], ['m9', [0, 2, 3, 7, 10]], ['7sus4', [0, 5, 7, 10]],
  // fifth omitted
  ['', [0, 4]], ['m', [0, 3]], ['7', [0, 4, 10]], ['maj7', [0, 4, 11]], ['m7', [0, 3, 10]],
];

/** Returns chord names for the given pitch classes; bass is the lowest note. */
export function identifyChord(pcs: number[], bass: number): string[] {
  const set = [...new Set(pcs)].sort((a, b) => a - b);
  if (set.length < 2) return [];
  const found: string[] = [];
  for (const root of set) {
    const intervals = set.map(p => (p - root + 12) % 12).sort((a, b) => a - b).join(',');
    for (const [suffix, iv] of CHORDS) {
      if ([...iv].sort((a, b) => a - b).join(',') === intervals) {
        let name = NOTES[root] + suffix;
        if (root !== bass) name += '/' + NOTES[bass];
        if (!found.includes(name)) found.push(name);
        break;
      }
    }
  }
  // chords rooted on the bass note first
  return found.sort((a, b) => Number(a.includes('/')) - Number(b.includes('/')));
}
