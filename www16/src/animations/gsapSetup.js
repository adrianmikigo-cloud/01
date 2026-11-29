import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { Flip } from 'gsap/Flip';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  MorphSVGPlugin,
  Flip,
  MotionPathPlugin,
  CustomEase
);

// Emil Kowalski's canonical curves registered directly in GSAP
CustomEase.create('emilOut', '0.23, 1, 0.32, 1');
CustomEase.create('emilInOut', '0.77, 0, 0.175, 1');
CustomEase.create('emilDrawer', '0.32, 0.72, 0, 1');

export {
  gsap,
  ScrollTrigger,
  SplitText,
  MorphSVGPlugin,
  Flip,
  MotionPathPlugin,
  CustomEase
};
