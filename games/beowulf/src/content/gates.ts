import type { EngineApi } from '../state/types';
import { cont, I, V } from './util';

// ===================== GATES =====================
// Each is a function over the EngineApi (the old gate* functions, with the DOM
// stripped out). Examine-choice handlers use `run`; forge judges receive the api.

export const gateWarden = (api: EngineApi) =>
  api.examine(
    "The Warden's Challenge",
    `<p>You break his words open: <span class="oe">searo</span> — war-gear, craft; <span class="oe">hæbbend</span> — a bearer; <span class="oe">hwæt syndon ge</span> — "what are you". <i>"What are you, bearers of armour?"</i> He asks who dares come armed to his shore.</p><p>How do you answer?</p>`,
    [
      {
        text: 'Answer plainly and truly: armed Geats, come as friends to Hrothgar.',
        meta: 'speak the old tongue',
        run: (api) => {
          api.raiseFaculty('tongue');
          api.flag('readOE');
          api.setFame(1);
          api.give({
            id: 'old_speech',
            ico: '📜',
            name: 'The Old Speech',
            desc: 'The knack of the old tongue. Carved runes and spoken challenges now give up their meaning to you.',
            key: true,
          });
          api.journal(
            'You can read the old tongue',
            'By breaking words into roots you knew, you understood and answered the warden. Carved runes will now yield their meaning.',
          );
          api.win(
            `The words leave your mouth in his own tongue; his spear lifts. <span class="speak">"Well answered. Pass, and good fortune go with you."</span><span class="award">✦ Tongue-craft sharpens · The Old Speech kept · Word-fame +1 · the way north opens</span>`,
            { label: 'Walk up the path', go: (api) => api.back() },
          );
        },
      },
      {
        text: 'Lose patience and raise your blade.',
        meta: 'reach for steel',
        run: (api) => {
          api.learn(
            `His spear snaps level and his men rise from the grass. Cooler heads prevail — but you have answered nothing, and the road stays shut. <span class="kenning">Meet his words with words.</span>`,
          );
        },
      },
    ],
  );

export const gateBoast = (api: EngineApi) =>
  api.forge(
    'The Boast (gielp)',
    `<p>Before the dark comes, custom demands the <b>gielp</b> — the formal boast that binds a warrior's honour to his deed. The line lives by <b>alliteration</b>: its strong words must share an opening sound.</p>${
      V(api.state) >= 1
        ? `<div class="perceive"><span class="who">Verse-sense stirs</span>feel for two strong words that strike the same opening sound across the break.</div>`
        : ''
    }`,
    {
      label: 'Compose your half-line boast',
      template: '"This night I shall ________ … and ________ the fiend."',
      fields: [
        { id: 'w1', ph: 'grapple' },
        { id: 'w2', ph: 'Grendel' },
      ],
      hint: 'Both words must begin with the same sound — e.g. <span class="oe">grapple</span> &amp; <span class="oe">Grendel</span>, or <span class="oe">slay</span> &amp; <span class="oe">scather</span>.',
      judge: (v, api) => {
        const a = (v[0] || '').trim().toLowerCase(),
          b = (v[1] || '').trim().toLowerCase();
        if (!a || !b) return;
        if (a[0] === b[0]) {
          api.raiseFaculty('verse');
          api.setFame(1);
          api.flag('boastOK');
          api.journal(
            'The boast sworn',
            'You swore your gielp in a true alliterating line, binding your honour to the deed before the whole hall.',
          );
          api.win(
            `Your voice rings the rafters: <span class="speak">"This night I shall ${a} and ${b} the fiend!"</span> The matched sounds rivet the line like iron; the hall pounds the boards.<span class="award">✦ Verse-sense sharpens · Word-fame +1 · your boast is sworn</span>`,
            cont(),
          );
        } else {
          api.learn(
            `The words clatter without music — <em>${a}</em> and <em>${b}</em> begin with different sounds, so the line will not bind. <span class="kenning">Alliteration needs the same opening sound across the break.</span> Forge it again.`,
          );
        }
      },
    },
  );

export const gateGrendel = (api: EngineApi) =>
  api.examine(
    'Grendel Comes',
    `<p>The monster fills the dark, eyes like furnace-coals. Your sword lies within reach — yet you swore your boast, and Grendel bears no weapon.</p><p><b>Why does Beowulf face Grendel bare-handed?</b> Answer from the heroic code, not from instinct.</p>`,
    [
      {
        text: 'Cast the sword aside — Grendel is unarmed; honour demands you meet him as an equal, hand to hand.',
        meta: 'the code',
        run: (api) => {
          api.raiseFaculty('lore');
          api.raiseFaculty('insight');
          api.setFame(2);
          api.flag('grendelSlain');
          api.give({
            id: 'arm',
            ico: '🦾',
            name: "Grendel's Arm",
            desc: 'Torn from the monster and hung beneath the gables of Heorot. Proof of the deed.',
          });
          api.journal(
            'Grendel defeated',
            'You met the unarmed monster bare-handed, as honour demanded, and tore his arm from him. He fled to die in the fens. Heorot is freed.',
          );
          api.win(
            `You drop the blade and lock your grip on Grendel's arm. The monster, who never met his match, feels fear for the first time — and with a wrench the arm tears free. He flees to die in the fens. Heorot is saved, and the road north now lies open.<span class="award">✦ Lore +1 · Insight +1 · Word-fame +2 · Grendel's Arm taken</span>`,
            { label: 'Dawn breaks over Heorot', go: (api) => api.gotoNode('heorot_threshold') },
          );
        },
      },
      {
        text: 'Seize your sword — meet claw with steel.',
        meta: 'instinct',
        run: (api) => {
          api.learn(
            `Your blade bites and glances off; no ordinary sword can harm him. Worse, by arming yourself against an unarmed foe you forfeit the <span class="kenning">honour the code prizes above winning itself</span>. Recall <i>why</i> Beowulf chooses bare hands.`,
          );
        },
      },
      {
        text: 'Recall what the boast and the heroic code demand of you.',
        meta: 'reflect — no penalty',
        run: (api) => {
          api.learn(
            `Glory is won by a <i>fair</i> struggle, and Grendel carries no blade. To match him with honour you must meet him the same way. <span class="kenning">Choose as Beowulf chose.</span>`,
          );
        },
      },
    ],
  );

export const gateMother = (api: EngineApi) =>
  api.examine(
    'Beneath the Mere',
    `<p>You plunge through the cold flood into the dry hall beneath. Grendel's mother is on you at once. You strike with <b>Hrunting</b> — and the famed old blade, for the first time in its long life, <i>will not bite</i>. The great name fails in your hand.</p>${
      I(api.state) >= 1
        ? `<div class="perceive"><span class="who">Insight stirs</span>an inherited name is not an earned deed; Hrunting's borrowed fame cannot do your work for you.</div>`
        : ''
    }<p>On the wall hangs an ancient sword, forged by giants, almost too heavy to lift. What do you do?</p>`,
    [
      {
        text: 'Cast aside the failed heirloom and seize the giant sword — trust your own strength, not a borrowed name.',
        meta: 'the capstone',
        run: (api) => {
          api.spend('hrunting');
          api.raiseFaculty('insight');
          api.raiseFaculty('lore');
          api.setFame(2);
          api.flag('motherSlain');
          api.give({
            id: 'hilt',
            ico: '⚒️',
            name: 'The Giant Hilt',
            desc: "The hilt of the ancient blade — its runes tell of the giants and the great flood. The rest melted in the monster's hot blood.",
          });
          api.give({
            id: 'head',
            ico: '💀',
            name: "Grendel's Head",
            desc: "Cut from the dead monster in his mother's lair, carried back to Heorot as proof.",
          });
          api.journal(
            'The mere won',
            "Hrunting, the inherited blade, failed — but you took up an ancient giant-forged sword and slew Grendel's mother by your own strength, then struck the head from Grendel's corpse. The blade melted in his venomous blood; only its rune-carved hilt remained.",
          );
          api.win(
            `You let Hrunting fall and heave up the giant blade. It bites where the famed sword could not, and the feud is ended. You strike the head from Grendel's corpse for proof. The monstrous blood melts the blade to its hilt alone — and you rise, alive, from the black water.<span class="award">✦ Insight +1 · Lore +1 · Word-fame +2 · the deed is done</span>`,
            { label: 'Rise from the mere', go: (api) => api.ending() },
          );
        },
      },
      {
        text: 'Strike again and again with Hrunting — trust the famous blade.',
        meta: 'cling to the name',
        run: (api) => {
          api.learn(
            `The renowned sword rings off her hide, useless. A borrowed reputation will not save you here. <span class="kenning">Look to your own strength — and to the great blade on the wall.</span>`,
          );
        },
      },
    ],
  );
