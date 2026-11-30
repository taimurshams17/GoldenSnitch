# Home magic update
- intro.js: title scene hold shortened by 1.3s (desktop 7400->6100ms, mobile 6800->5500ms)
- intro-gs.css: smaller SKIP INTRO on phones; removed lake shimmer lines, ghost candle discs, heavy blur filters on phones
- gs-home-hp.css / gs-home-hp.js: castle gate + flying snitch, 3 classrooms, owl-post CTA, palette alignment,
  typed-line jitter fix, tour-panel height lock (no layout jump)
- assets/images/hp/*.svg: transparent illustrations (snitch, castle, owl, telescope, cauldron, crystal)
- sw.js cache bumped to v35

## v5
- Hero: removed hidden layers (wave ribbons, aurora, orbit rings, floating formulas, phone mock) from app.js markup + logic and from CSS/keyframes
- Phone hero (<=640px): wizard with wand glow rises from the bottom, tighter copy, soft fade into the castle gate
