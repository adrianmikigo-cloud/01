const TAU = Math.PI * 2;

export const audioEffects = {
  spectrum: 'Widmo — słupki reagują na energię poszczególnych częstotliwości.',
  waveform: 'Fala — przebieg sygnału rysowany w czasie rzeczywistym.',
  rings: 'Rezonans — współśrodkowe kręgi rozszerzają się z basem.',
  ribbons: 'Wstęgi — trzy warstwy kreślą różne odcinki fali.',
  particles: 'Konstelacja — pasma częstotliwości wypychają punkty na zewnątrz.',
  tunnel: 'Tunel — kolejne obręcze zmieniają głębokość wraz z sygnałem.',
  terrain: 'Krajobraz — widmo układa się w nakładające się grzbiety.',
  matrix: 'Matryca — poszczególne pola rozświetlają się wraz ze wzrostem energii.',
  orbitals: 'Orbity — trzy elipsy reagują na niskie, średnie i wysokie tony.'
};

export function drawAudioEffect(mode, { pen, width: w, height: h, accent, secondary, bass, band, sample }) {
  const x = w / 2, y = h / 2, r = Math.min(w, h) * .27;
  pen.lineWidth = 1.75;
  pen.lineCap = 'round';
  const ink = (i, opacity = .9) => {
    pen.globalAlpha = opacity;
    pen.strokeStyle = pen.fillStyle = i % 2 ? secondary : accent;
  };
  const curve = (count, point, closed = false) => {
    pen.beginPath();
    for (let i = 0; i <= count; i++) {
      const [px, py] = point(i, i / count);
      if (i === 0) pen.moveTo(px, py); else pen.lineTo(px, py);
    }
    if (closed) pen.closePath();
    pen.stroke();
  };

  switch (mode) {
    case 'pulse': {
      const radius = r * (1 + bass * .16);
      for (let i = 1; i <= 4; i++) {
        ink(i, .14 + i * .046);
        pen.beginPath(); pen.arc(x, y, radius * (.60 + i * .20), 0, TAU); pen.stroke();
      }
      for (let i = 0; i < 96; i++) {
        const angle = i / 96 * TAU;
        const level = band((i < 48 ? i : 95 - i) / 47);
        ink(i < 48 ? 0 : 1, .25 + level * .68);
        const end = radius * (1.05 + level * .48);
        pen.beginPath();
        pen.moveTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
        pen.lineTo(x + Math.cos(angle) * end, y + Math.sin(angle) * end);
        pen.stroke();
      }
      ink(0);
      curve(100, (_, t) => [x + (t * 2 - 1) * radius * .75, y + sample(t) * radius * .58 * Math.sin(t * Math.PI)]);
      break;
    }

    case 'spectrum':
      for (let i = 0; i < 45; i++) {
        const level = band(i / 44);
        const size = 3 + level * h * .56;
        ink(i, .28 + level * .65);
        pen.fillRect(w * .09 + i * w * .82 / 45, y - size / 2, w * .68 / 45, size);
      }
      break;
    case 'waveform':
      ink(0, .23);
      curve(1, (_, t) => [w * (.07 + .86 * t), y]);
      ink(0);
      curve(192, (_, t) => [w * (.07 + .86 * t), y + sample(t) * h * .42]);
      break;
    case 'rings':
      for (let i = 0; i < 8; i++) {
        const level = band(i / 9);
        ink(i, .23 + level * .55);
        pen.beginPath();
        pen.arc(x, y, r * (.22 + i * .15 + bass * .24 + level * .1), 0, TAU);
        pen.stroke();
      }
      break;
    case 'ribbons':
      for (let i = 0; i < 3; i++) {
        ink(i, .85 - i * .15);
        curve(108, (_, t) => [w * (.06 + .88 * t), y + (i - 1) * h * .11 + h * (.045 * Math.sin(t * TAU + i) + sample((t + i * .19) % 1) * .29) * Math.sin(t * Math.PI)]);
      }
      break;
    case 'particles':
      for (let i = 0; i < 160; i++) {
        const angle = i * 2.39996;
        const level = band((i % 48) / 47);
        const distance = r * Math.sqrt(i / 160) * (.91 + level * .7);
        ink(i, .26 + level * .67);
        pen.beginPath();
        pen.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 1.1 + level * 2, 0, TAU);
        pen.fill();
      }
      break;
    case 'tunnel':
      for (let i = 0; i < 10; i++) {
        const size = r * (.14 + i * .128 + bass * .14);
        const lean = (i - 5) * band(i / 13) * w * .014;
        ink(i, .22 + i * .064);
        pen.beginPath();
        pen.ellipse(x + lean, y, size * 1.44, size, band(i / 10) * .3, 0, TAU);
        pen.stroke();
      }
      break;
    case 'terrain':
      for (let i = 0; i < 7; i++) {
        ink(i, .32 + i * .09);
        curve(56, (_, t) => [w * (.08 + t * .84), h * (.38 + i * .072) - h * (.035 * Math.sin(t * TAU + i * .6) + band((t + i * .064) % 1) * .18) * Math.sin(t * Math.PI)]);
      }
      break;
    case 'matrix':
      for (let i = 0; i < 18; i++) {
        const level = band(i / 17);
        for (let j = 0; j < 9; j++) {
          ink(i, level * 9 > j ? .26 + level * .62 : .12);
          pen.fillRect(w * (.09 + i * .82 / 18), h * (.77 - j * .064), w * .032, h * .043);
        }
      }
      break;
    case 'orbitals':
      for (let i = 0; i < 3; i++) {
        const level = band([.07, .35, .74][i]);
        const spin = i * Math.PI / 3 + level * .32;
        ink(i, .43 + level * .53);
        pen.beginPath();
        pen.ellipse(x, y, r * (1.03 + level * .38), r * (.39 + level * .31), spin, 0, TAU);
        pen.stroke();
      }
      break;
  }
  pen.globalAlpha = 1;
}
