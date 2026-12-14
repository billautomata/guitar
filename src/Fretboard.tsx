import { NOTES, TUNING, STRING_NAMES, FRETS } from './music';

export type Orientation = 'right' | 'left' | 'vertical';

type Props = {
  orientation: Orientation;
  mark: (string: number, fret: number) => { label: string; color: string } | null;
  onClick?: (string: number, fret: number) => void;
};

const INLAYS = [3, 5, 7, 9, 15];
const frets = Array.from({ length: FRETS + 1 }, (_, f) => f);

export function Fretboard({ orientation, mark, onClick }: Props) {
  const vertical = orientation === 'vertical';
  // position along the neck (grid track index, 2 = first track after labels)
  const along = (f: number) => (orientation === 'left' ? FRETS - f + 1 : f + 2);
  // position across the neck: horizontal → high e on top; vertical → low E on the left
  const across = (s: number) => (vertical ? 5 - s + 2 : s + 1);
  const place = (s: number | null, f: number, labelTrack?: number) => {
    const a = along(f);
    const c = s === null ? labelTrack! : across(s);
    return vertical ? { gridRow: a, gridColumn: c } : { gridColumn: a, gridRow: c };
  };
  const nameTrack = vertical ? 1 : orientation === 'left' ? FRETS + 2 : 1;
  const numTrack = vertical ? 8 : 7;

  const tracks = frets.map(f => (f === 0 ? '44px' : `${Math.round(100 * Math.pow(0.97, f))}fr`));
  if (orientation === 'left') tracks.reverse();
  const alongTpl = orientation === 'left' ? [...tracks, '32px'] : ['32px', ...tracks];
  const style = vertical
    ? { gridTemplateRows: ['28px', ...tracks].join(' '), gridTemplateColumns: '32px repeat(6, 44px) 32px' }
    : { gridTemplateColumns: alongTpl.join(' '), gridTemplateRows: 'repeat(6, 42px) 26px' };

  return (
    <div className={`board ${orientation}`} style={style}>
      {/* wood */}
      <div className="wood" style={vertical
        ? { gridRow: `3 / ${FRETS + 3}`, gridColumn: '2 / 8' }
        : { gridColumn: orientation === 'left' ? `1 / ${FRETS + 1}` : `3 / ${FRETS + 3}`, gridRow: '1 / 7' }} />
      {/* inlays */}
      {frets.filter(f => INLAYS.includes(f) || f === 12).map(f => (
        <div key={'in' + f} className="inlay-wrap" style={vertical
          ? { gridRow: along(f), gridColumn: '2 / 8' } : { gridColumn: along(f), gridRow: '1 / 7' }}>
          <div className={f === 12 ? 'inlay double' : 'inlay'}><span /><span /></div>
        </div>
      ))}
      {/* string names */}
      {TUNING.map((_, s) => (
        <div key={'n' + s} className="label sname"
          style={vertical ? { gridRow: 1, gridColumn: across(s) } : { gridColumn: nameTrack, gridRow: across(s) }}>
          {STRING_NAMES[s]}
        </div>
      ))}
      {/* fret numbers */}
      {frets.map(f => (
        <div key={'f' + f} className="label fnum" style={place(null, f, numTrack)}>{f}</div>
      ))}
      {/* cells */}
      {TUNING.map((open, s) => frets.map(f => {
        const m = mark(s, f);
        return (
          <div key={s + '-' + f} className={`cell ${f === 0 ? 'nut' : ''}`} style={place(s, f)}
            onClick={() => onClick?.(s, f)} title={NOTES[(open + f) % 12]}>
            <div className="string" style={{ ['--w' as string]: `${1 + s * 0.45}px` }} />
            {m && <div className="dot" style={{ background: m.color }}>{m.label}</div>}
          </div>
        );
      }))}
    </div>
  );
}
