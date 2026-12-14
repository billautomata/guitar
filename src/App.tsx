import { useState } from 'react';
import { NOTES, TUNING, SCALES, STRING_NAMES, identifyChord } from './music';
import { Fretboard, Orientation } from './Fretboard';

function Scales({ orientation }: { orientation: Orientation }) {
  const [root, setRoot] = useState(0);
  const [type, setType] = useState('Major');
  const iv = SCALES[type];
  return (
    <>
      <div className="controls">
        <select value={root} onChange={e => setRoot(+e.target.value)}>
          {NOTES.map((n, i) => <option key={n} value={i}>{n}</option>)}
        </select>
        <select value={type} onChange={e => setType(e.target.value)}>
          {Object.keys(SCALES).map(t => <option key={t}>{t}</option>)}
        </select>
        <span className="notes">{iv.map(i => NOTES[(root + i) % 12]).join('  ')}</span>
      </div>
      <Fretboard orientation={orientation} mark={(s, f) => {
        const pc = (TUNING[s] + f) % 12;
        if (!iv.includes((pc - root + 12) % 12)) return null;
        return { label: NOTES[pc], color: pc === root ? '#d64933' : '#3a7ca5' };
      }} />
      <p className="hint">Red = root note</p>
    </>
  );
}

// per string: null = muted, 0 = open, n = fret
function Chords({ orientation }: { orientation: Orientation }) {
  const [frets, setFrets] = useState<(number | null)[]>([null, null, null, null, null, null]);
  const toggle = (s: number, f: number) =>
    setFrets(fs => fs.map((v, i) => (i === s ? (v === f ? null : f) : v)));

  const played = frets.map((f, s) => (f === null ? null : (TUNING[s] + f) % 12));
  const pcs = played.filter((p): p is number => p !== null);
  // bass: lowest string played (last index = low E)
  let bass = -1;
  for (let s = 5; s >= 0; s--) if (played[s] !== null) { bass = played[s]!; break; }
  const names = bass >= 0 ? identifyChord(pcs, bass) : [];

  return (
    <>
      <div className="controls">
        <button onClick={() => setFrets([null, null, null, null, null, null])}>Clear</button>
        <span className="hint">Click a fret to press it, click column 0 for an open string, click again to mute.</span>
      </div>
      <Fretboard orientation={orientation} onClick={toggle} mark={(s, f) =>
        frets[s] === f ? { label: NOTES[(TUNING[s] + f) % 12], color: '#d64933' } : null} />
      <div className="strings">
        {frets.map((f, s) => <span key={s}>{STRING_NAMES[s]}: {f === null ? 'x' : f}</span>).reverse()}
      </div>
      <div className="result">
        {pcs.length === 0 ? 'Press some notes'
          : names.length ? <><b>{names[0]}</b>{names.length > 1 && <span className="alt"> also: {names.slice(1).join(', ')}</span>}</>
          : <>Unknown chord ({[...new Set(pcs)].map(p => NOTES[p]).join(' ')})</>}
      </div>
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState<'scales' | 'chords'>('scales');
  const [orientation, setOrientation] = useState<Orientation>(
    () => (new URLSearchParams(location.search).get('o') as Orientation) || (localStorage.getItem('orientation') as Orientation) || 'right');
  const orient = (o: Orientation) => { setOrientation(o); localStorage.setItem('orientation', o); };
  return (
    <div className="app">
      <div className="tabs">
        <button className={tab === 'scales' ? 'on' : ''} onClick={() => setTab('scales')}>Scales</button>
        <button className={tab === 'chords' ? 'on' : ''} onClick={() => setTab('chords')}>Chord Finder</button>
        <span className="orient">
          {(['right', 'left', 'vertical'] as Orientation[]).map(o => (
            <button key={o} className={orientation === o ? 'on' : ''} onClick={() => orient(o)}>
              {o === 'right' ? 'Right-handed' : o === 'left' ? 'Left-handed' : 'Vertical'}
            </button>))}
        </span>
      </div>
      {tab === 'scales' ? <Scales orientation={orientation} /> : <Chords orientation={orientation} />}
    </div>
  );
}
