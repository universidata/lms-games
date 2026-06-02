import type { IntroDef } from '../state/types';
import openingImg from '../assets/opening.png';

export const INTRO_ART =
  'An aged Anglo-Saxon scop sings in a smoky timber mead-hall, firelight glinting on his harp and on the upturned faces of warriors leaning from the shadowed mead-benches to listen; above the flames the song takes ghostly shape — a longship on a black sea, a looming monstrous silhouette, a glimmer of gold';

// The opening invocation. `body` is the shared inner HTML of the .intro panel
// (everything except the Begin button); the Intro panel adds the button + art,
// the Tale modal reuses `body` alone.
export const intro: IntroDef = {
  art: INTRO_ART,
  artSrc: openingImg,
  body:
    '<div class="hwaet">Hwæt!</div><div class="listen">— Listen —</div>' +
    '<p class="lead">You are Beowulf, a young warrior of the Geats, and this is the song of your first great deed.</p>' +
    '<div class="rule"></div>' +
    '<p>Far across the cold water, the hall of the Danes lies under a curse: each night the monster Grendel empties its benches of men. You have crossed the sea to end him — and to win the one thing that outlasts a warrior: a <b>name</b> that singers will carry long after you are bone. Earn fame enough, and this saga is yours.</p>' +
    '<p>This world answers those who pay attention. <b>Walk</b> where the paths lead. <b>Look closely</b> at what you pass — the old speech is carved into rune-sticks and doorposts, and a man who can read it sees further than others. <b>Speak</b> with those you meet; a wise word opens what a drawn blade cannot.</p>' +
    '<p>What you gather — names, lore, tokens — you carry with you. And there are doors in this world that open only to a warrior who has gathered the right understanding to pass them.</p>' +
    '<p>If your road ever seems dark, ask the <b>scop</b> who travels at your side; a good poet always knows the way.</p>' +
    '<div class="rule"></div>' +
    '<p style="text-align:center;font-style:italic;color:var(--gold-bright)">You begin where your keel first bit the sand.</p>',
};
