import { continueRender, delayRender, staticFile } from 'remotion';

// Montserrat (SIL Open Font License) from public/fonts, loaded once per page before the first frame.
const WEIGHTS: [string, number][] = [
  ['Medium', 500],
  ['SemiBold', 600],
  ['Bold', 700],
  ['ExtraBold', 800],
  ['Black', 900],
];
if (typeof document !== 'undefined' && typeof FontFace !== 'undefined') {
  const wait = delayRender('phông Montserrat');
  Promise.all(
    WEIGHTS.map(([name, weight]) =>
      new FontFace('VTK Sans', `url(${staticFile(`fonts/Montserrat-${name}.ttf`)})`, { weight: String(weight) })
        .load()
        .then((f) => document.fonts.add(f)),
    ),
  )
    .then(() => continueRender(wait))
    .catch((e) => {
      console.error(e);
      continueRender(wait);
    });
}
