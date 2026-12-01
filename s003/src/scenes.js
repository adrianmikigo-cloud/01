// scenes.js — rejestr sekwencji powiązany z sekcjami utworu (czasy z analysis.json)
import audio from "./audio.js";
import { sIntro, sBuild1, sVerse1, sVerse2, sChorus1, sBreak1 } from "./act1.js";
import { sVerse3, sLift1, sChorus2, sBuild2, sChorus3, sClimax, sBreakdown, sFinale, sOutro } from "./act2.js";

const DRAW = {
  intro: sIntro, build1: sBuild1, verse1: sVerse1, verse2: sVerse2, chorus1: sChorus1,
  break1: sBreak1, verse3: sVerse3, lift1: sLift1, chorus2: sChorus2, build2: sBuild2,
  chorus3: sChorus3, climax: sClimax, breakdown: sBreakdown, finale: sFinale, outro: sOutro,
};

export const SCENES = audio.sections.map((s) => ({
  name: s.name,
  start: s.start,
  end: s.end,
  draw: (ctx, lt, gt) => DRAW[s.name].draw(ctx, lt, gt),
}));

// Przejścia: (t, typ, długość, a, b). Cięcia na granicach sekcji lądują na takcie.
export const TRANSITIONS = [
  { t: audio.sections[1].start, type: "flash", dur: 0.9 },
  { t: audio.sections[13].start, type: "flash", dur: 1.1 },     // breakdown -> finale
  { t: audio.sections[14].start - 0.35, type: "fade", dur: 0.9, a: "finale", b: "outro" },
];
