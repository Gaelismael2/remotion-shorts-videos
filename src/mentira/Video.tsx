import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { SCENES } from './timing';
import { Subs } from './Overlay';
import { SCENE_VIEWS } from './scenes';

const FONTS: [string, string, string][] = [
  ['MontserratX', '800', 'montserrat-latin-800-normal.woff2'], ['MontserratX', '900', 'montserrat-latin-900-normal.woff2'], ['CourierX', '700', 'courier-prime-latin-700-normal.woff2'],
];
const Scene: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame(); const View = SCENE_VIEWS[i];
  return <AbsoluteFill style={{ backgroundColor: '#000' }}><View f={f} g={SCENES[i].from} dur={SCENES[i].dur} /><Subs scene={i + 1} f={f} /></AbsoluteFill>;
};
export const UltimaMentiraVideo: React.FC = () => {
  const [ready, setReady] = useState(false); const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    Promise.all(FONTS.map(async ([n, w, file]) => { const x = new FontFace(n, `url(${staticFile(`mentira/fonts/${file}`)})`, { weight: w }); document.fonts.add(await x.load()); }))
      .then(() => { setReady(true); continueRender(h); }).catch(cancelRender);
  }, [h]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('mentira/mezcla.mp3')} />
      {ready && SCENES.map((s, i) => <Sequence key={s.id} name={`Escena ${s.id}`} from={s.from} durationInFrames={s.dur}><Scene i={i} /></Sequence>)}
    </AbsoluteFill>
  );
};
