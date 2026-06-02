import type { EngineApi, State } from '../state/types';
import {
  HROTHGAR_ART,
  SCOP_ART,
  SCOP_FIRE_ART,
  UNFERTH_ART,
  WARDEN_ART,
  WARDEN_OK_ART,
  WEALHTHEOW_ART,
  WOODCUTTER_ART,
} from './art';
import { cont, has, I, L, T } from './util';
import { gateWarden } from './gates';
import { NODES } from './nodes';
import { style } from './style';

// ===================== NPCs =====================

export const talkScop = (api: EngineApi) =>
  api.dialogue(
    'Your scop',
    `<span class="speak">"A new shore, lad. Look well at everything before you trust your sword — sagas are won by the watchful."</span>`,
    [
      { text: '"Where should I go?"', reply: (s) => `<span class="speak">${scopLine(s)}</span>` },
      { text: 'Let him doze', go: (api) => api.back() },
    ],
    SCOP_ART,
  );

export const talkScopLay = (api: EngineApi) =>
  api.dialogue(
    'Your scop, by the fire',
    `<p>He sets fingers to the harp and gives you a verse of an old lay:</p><p style="color:var(--green);font-style:italic">"…over the swan-road, sought the sea-cliffs, / storm-beaten, steel-bright, the bold sword-bearers…"</p><p>Hear how the strong beats chime on one sound — <i>swan</i>, <i>sea</i>; <i>storm</i>, <i>steel</i>, <i>sword</i>. That hammer-stroke of matched sounds is the bone of the old verse.</p>`,
    (s) =>
      s.flags.verse_lay
        ? [{ text: 'Thank him and rise', go: (api) => api.back() }]
        : [
            {
              text: 'Listen close, and take the music in',
              meta: 'gather verse',
              say: '(you listen close, taking the music in)',
              learn: (api) => {
                api.raiseFaculty('verse');
                api.flag('verse_lay');
                api.journal(
                  'The music of the line',
                  'Old English verse binds each line by alliteration — strong words sharing an opening sound across the break. Get the hammer-beats to chime and the line "binds".',
                );
              },
              reply: `The pattern lodges in your ear — you could forge such a line yourself now.<span class="award">✦ Verse-sense sharpens</span>`,
            },
            { text: 'Rise', go: (api) => api.back() },
          ],
    SCOP_FIRE_ART,
  );

export const talkWoodcutter = (api: EngineApi) =>
  api.dialogue(
    'The old woodcutter',
    api.flagged('k_blade')
      ? `<span class="speak">"Mind how you go, young one. Bright blades and dark moors don't always end in songs."</span>`
      : `<p class="speak">"This old sword? The songs call it <em>beado-lēoma</em> — the battle-light, for the way good steel throws light in the dark of a fight."</p><p>A blade named not for what it is, but for what it <i>does</i>.</p>`,
    (s) =>
      s.flags.k_blade
        ? [{ text: 'Nod and go', go: (api) => api.back() }]
        : [
            {
              text: '"Battle-light" — another kenning. Keep it.',
              meta: 'gather a kenning',
              say: '"Battle-light — I\'ll keep that."',
              learn: (api) => {
                api.raiseFaculty('tongue');
                api.give({
                  id: 'k_blade',
                  ico: '⚔️',
                  name: 'battle-light',
                  desc: "A poet's name for the sword — its flash in the dark of a fight.",
                });
                api.flag('k_blade');
                api.journal(
                  "The poets' way of naming",
                  'Another kenning: the sword is the "battle-light". Names like these are a poet\'s coin.',
                );
              },
              reply: `<em>Battle-light</em> joins your store of words.<span class="award">✦ Tongue-craft sharpens</span>`,
            },
            {
              text: 'Ask after the road ahead',
              say: '"What lies on the road ahead?"',
              reply: `<span class="speak">"North to Heorot, and grief. The old king's hall is hunted by a thing that walks at night. Mind yourself."</span>`,
            },
            { text: 'Take your leave', go: (api) => api.back() },
          ],
    WOODCUTTER_ART,
  );

export const talkWarden = (api: EngineApi) => {
  if (api.flagged('readOE')) {
    api.dialogue(
      'The Coast-Warden',
      `<span class="speak">"Pass, Geat. The hall lies north — give Grendel a harder welcome than he's given us."</span>`,
      [{ text: 'Thank him and go', go: (api) => api.back() }],
      WARDEN_OK_ART,
    );
    return;
  }
  api.dialogue(
    'The Coast-Warden',
    `<p>His spear stays level. The challenge hangs unanswered:</p><p>${wardenLine(api.state)}</p>`,
    [
      {
        text: '"Who are you, to bar my road?"',
        reply: `<span class="speak">"Warden of this coast, twelve hard winters. I weigh every keel that grounds here — friend, or fresh grief for my king."</span>`,
      },
      {
        text: '"I have come to kill the monster Grendel."',
        reply: `Hope flickers and is hidden. <span class="speak">"Bold words. Answer me first in the speech of this land, or this spear stays where it is."</span>`,
      },
      {
        text: 'Answer his challenge — break the old words into roots you know.',
        meta: 'answer in the old tongue',
        go: (api) => gateWarden(api),
      },
      {
        text: 'Let your scop translate it for you.',
        meta: 'turn to the scop',
        scop: true,
        say: '(you turn to your scop)',
        reply: `"He asks what armoured men dare land on his coast — but he'll want that answer from you, lad, in his own tongue."`,
      },
    ],
    WARDEN_ART,
  );
};

export const talkHrothgar = (api: EngineApi) => {
  if (api.flagged('kenningOK')) {
    api.dialogue(
      'King Hrothgar',
      `<span class="speak">"Welcome again, Geat. My hall — and my hope — are yours tonight."</span>`,
      [{ text: 'Bow and withdraw', go: (api) => api.back() }],
      HROTHGAR_ART,
    );
    return;
  }
  api.dialogue(
    'King Hrothgar',
    `<p class="speak">"You crossed deep water to reach my door. Tell me why — and tell it as a poet would, not a merchant."</p><p>He is testing whether you know the old way of naming: a thing told by what it <i>does</i>, not what it <i>is</i>.${
      api.has('k_whale') ? ' <i>(You recall the rune-stick from the shore…)</i>' : ''
    }</p>`,
    (s) =>
      s.flags.kenningOK
        ? [{ text: 'Bow and withdraw', go: (api) => api.back() }]
        : [
            {
              text: '"I crossed the whale-road in my foamy-necked ship to seek your gold-hall."',
              meta: 'speak in kennings',
              learn: (api) => {
                api.raiseFaculty('tongue');
                api.setFame(1);
                api.flag('kenningOK');
                api.journal(
                  'Received by the king',
                  "You greeted Hrothgar in the poets' way, naming things by their deeds. He has received you as a man of worth.",
                );
              },
              reply: `Hrothgar leans forward, eyes bright. <span class="speak">"You know our way of speaking — naming the sea by its deeds."</span> Three kennings, spoken as a scop would.<span class="award">✦ Tongue-craft sharpens · Word-fame +1 · Hrothgar's regard won</span>`,
            },
            {
              text: '"I sailed the sea in my boat to reach your hall."',
              meta: 'plain words',
              reply: `His mouth tightens. <span class="speak">"You name things as a trader counts coins."</span> <span class="kenning">A kenning renames a thing by its deed — "whale-road" for the sea.</span> Speak again.`,
            },
            {
              text: '"Lord, teach me the poet\'s way of naming first."',
              meta: 'ask to learn',
              reply: `<span class="speak">"We name the sea the 'whale-road', the body the 'bone-house', battle the 'storm of swords' — by deed, not by thing. That is the kenning."</span> Now choose your words again.`,
            },
            {
              text: '(aside) glance to your scop',
              meta: 'turn to the scop',
              scop: true,
              say: '(you murmur aside to your scop)',
              reply: `"You gathered such names already, lad — on the shore, the whale-road; among the bones, the bone-house. Name a thing by its deed, and greet the king so."`,
            },
          ],
    HROTHGAR_ART,
  );
};

export const talkUnferth = (api: EngineApi) => {
  if (api.flagged('flyteOK')) {
    api.dialogue(
      'Unferth',
      `<p class="speak">"…You have a tongue on you, Geat, I'll grant it. Here — take Hrunting, my own sword, to the mere. Let it taste what mine has feared to."</p>`,
      [{ text: 'Accept the blade with grace', go: (api) => api.back() }],
      UNFERTH_ART,
    );
    return;
  }
  api.forge(
    'Unferth · The Flyting',
    `<p>Unferth rises, thick with envy:</p><p class="speak">"You are that Beowulf who lost a swimming-match to Breca — a boy's contest, and you failed it. What will you do against Grendel?"</p><p>This is a <b>flyting</b> — a duel of words, won by the best-reasoned <i>reframing</i>, not the loudest insult.</p>${
      I(api.state) >= 1
        ? `<div class="perceive"><span class="who">Insight stirs</span>he fears being eclipsed. Turn the charge; do not merely return it.</div>`
        : ''
    }`,
    {
      label: 'Answer the taunt — reframe the contest in your favour',
      fields: [{ id: 'fl', ph: 'Make your case to the hall…' }],
      hint: 'Recast the "failure": the cold sea, the long nights, the sea-monsters you fought and beat.',
      scop: `"Don't trade him insult for insult — recast the tale. Those nights battling sea-beasts in the freezing dark were the true test, and you came through alive. Tell it so."`,
      art: UNFERTH_ART,
      judge: (v, api) => {
        const t = (v[0] || '').toLowerCase();
        const reframes =
          /sea|night|monster|cold|storm|day|nicor|sword|won|truth|courage|saved|fought|defend|swam|beast|water/.test(t);
        const long = t.trim().split(/\s+/).length >= 6;
        if (reframes && long) {
          api.raiseFaculty('insight');
          api.setFame(1);
          api.flag('flyteOK');
          api.give({
            id: 'hrunting',
            ico: '🗡️',
            name: 'Hrunting',
            desc: "Unferth's own sword, lent in grudging respect. An old blade with a great name — and a name is not the same as a deed.",
            key: true,
          });
          api.journal(
            'The flyting won',
            'You turned Unferth\'s taunt by recasting your "failure" as nights battling sea-monsters in the freezing dark — shame made into proof of courage. He yields, and lends you his sword.',
          );
          api.win(
            `The hall stills, then roars. Unferth sinks back, silenced — and later presses his own sword <b>Hrunting</b> into your hand.<span class="award">✦ Insight deepens · Word-fame +1 · Hrunting received</span>`,
            cont(),
          );
        } else {
          api.learn(
            `Your words land flat — an insult traded for an insult, and the hall is unmoved. <span class="kenning">A flyting is won by reinterpreting the charge, not returning it.</span> Recall what truly happened on the water.`,
          );
        }
      },
    },
  );
};

export const talkWealhtheow = (api: EngineApi) => {
  if (api.flagged('cupOK')) {
    api.dialogue(
      'Queen Wealhtheow',
      `<p class="speak">"Bear yourself tonight as you bore yourself just now, and the Danes will not forget you."</p>`,
      [{ text: 'Bow to the queen', go: (api) => api.back() }],
      WEALHTHEOW_ART,
    );
    return;
  }
  api.examine(
    'Queen Wealhtheow',
    `<p>The queen holds out the gold mead-cup. The hall has gone quiet to watch. ${
      L(api.state) >= 1
        ? 'You know the cup passes by rank, and that to take it is to accept a place and a pledge.'
        : 'You sense more is meant by this than a drink.'
    }</p>`,
    [
      {
        text: 'Take the cup with both hands, drink, and pledge your life to free the hall — then return it with thanks.',
        meta: 'honour the ritual',
        run: (api) => {
          api.raiseFaculty('lore');
          api.setFame(1);
          api.flag('cupOK');
          api.journal(
            "The queen's cup",
            'You received Wealhtheow\'s cup with the right courtesy and made your pledge before the hall — accepting your place and your duty within it.',
          );
          api.win(
            `A murmur of approval runs the benches. The queen inclines her head: you have answered the ritual rightly, and bound yourself to the hall.<span class="award">✦ Lore deepens · Word-fame +1 · the queen's regard won</span>`,
            cont(),
          );
        },
      },
      {
        text: 'Snatch the cup and drink deep without ceremony.',
        meta: 'no courtesy',
        run: (api) => {
          api.learn(
            `The hall stiffens; the queen's smile cools. The cup is courtesy and rank, not mere drink. <span class="kenning">Receive it as a guest who knows the customs of the hall.</span>`,
          );
        },
      },
      {
        text: 'Wave it away — there is no time for ceremony.',
        meta: 'refuse',
        run: (api) => {
          api.learn(
            `To refuse the queen's cup is to spurn the hall itself. The benches mutter. <span class="kenning">The ritual is how the hall makes you one of its own — honour it.</span>`,
          );
        },
      },
      {
        text: 'Glance to your scop about the custom.',
        meta: 'turn to the scop',
        run: (api) =>
          api.scopSays(
            `"Take the cup in both hands, lad, drink, and pledge — it is rank and courtesy, not mere thirst. Then return it with thanks."`,
          ),
      },
    ],
    WEALHTHEOW_ART,
  );
};

// ===================== COMPASS & COMPANION =====================
export const wardenLine = (s: State) =>
  T(s) >= 2
    ? `<span class="oe">"Hwæt syndon ge searo-hæbbendra?"</span> — <i>"What are you, bearers of armour?"</i>`
    : `<span class="oe locked">"Hwæt syndon ge searo-hæbbendra?"</span> <span style="color:var(--ink-dim);font-style:italic">(a fog of half-known sounds)</span>`;

const regionOf = (id: string) => NODES[id].region;

export const scopLine = (s: State): string => {
  const at = s.node;
  if (at === 'shore_dune' && !s.flags.readOE)
    return has(s, 'k_whale')
      ? `"You've the old words in your ear now — face the warden and answer in his own tongue, not with steel."`
      : `"Steel won't open this road. His speech is close to ours; listen for the roots you know. The tide-line below may teach you a word."`;
  if (regionOf(at) === 'shore')
    return `"Look to the tide-line and your gear before you climb to meet an armed man — and remember, what you gather you may spend at a barred door."`;
  if (regionOf(at) === 'approach')
    return `"The wood and the old tower are worth a look — the watchful win sagas. But Heorot lies north, and your work with it."`;
  if (regionOf(at) === 'heorot' && !s.flags.grendelSlain) {
    if (!s.flags.kenningOK) return `"First win the king. Greet Hrothgar as a poet would — in the old names for things."`;
    if (!s.flags.flyteOK)
      return `"Unferth is spoiling for a word-duel. Don't out-shout him — out-think him. Turn his taunt back as praise."`;
    if (!s.flags.cupOK) return `"The queen will bring the cup. Receive it with the courtesy the hall expects."`;
    if (!s.flags.boastOK)
      return `"Swear your boast at the fire — and mind the music of it, the matched sounds. Then keep the watch."`;
    return `"All is ready. Take your place for the night-watch, and may your boast hold true."`;
  }
  if (regionOf(at) === 'heorot')
    return `"The hall is freed — but Hrothgar speaks of a second terror in the fens to the north. The feud is not yet finished."`;
  if (regionOf(at) === 'fens')
    return `"Read this grim place before you go on — even the monster's grief has meaning. The mere lies north."`;
  if (regionOf(at) === 'mere')
    return `"This is the hardest water you'll ever swim. Trust your own arm down there, lad — not a borrowed name."`;
  return `"North, and onward. That's our road."`;
};

export const askScop = (api: EngineApi) =>
  api.dialogue(
    style.companionName,
    scopLine(api.state),
    [
      {
        text: '"What else should I watch for?"',
        reply: `"Look at everything, speak with everyone, and gather what you can. A saga is won by the watchful."`,
      },
      { text: 'Step back', go: (api) => api.back() },
    ],
    style.companionArt,
    'scop',
  );
