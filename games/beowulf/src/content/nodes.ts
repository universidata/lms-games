import type { ExitDef, NodeDef } from '../state/types';
import { cont, has, I, L, T } from './util';
import {
  talkHrothgar,
  talkScop,
  talkScopLay,
  talkUnferth,
  talkWarden,
  talkWealhtheow,
  talkWoodcutter,
  wardenLine,
} from './npcs';
import { gateBoast, gateGrendel, gateMother } from './gates';

export const NODES: Record<string, NodeDef> = {
  /* ---------- SHORE ---------- */
  shore_surf: {
    region: 'shore',
    title: 'The Surf-Line',
    art: 'A lone young Geat warrior stands on a grey, wind-bitten northern beach at first light, his beached longship behind him, sea and sky the same iron grey, dune-grass bending in the cold wind',
    long: () =>
      `<p>Salt and cold iron. Your longship lies grounded behind you, timbers ticking as they cool. Grey sea, greyer sky, wind-bent grass along the dunes.</p><p>You could pick along the <b>tide-line</b>, go to your <b>ship</b> where your gear and your drowsing scop wait, or climb toward the <b>warden</b> who stands black against the clouds up the dune-path.</p>`,
    short: () =>
      `<p>The surf hisses at your back; the tide-line, your ship, and the watching warden are each within reach.</p>`,
    look: () => [
      {
        id: 'sea',
        label: 'The grey, heaving sea',
        run: (api) =>
          api.examine(
            'The Sea',
            `<p>The water you crossed runs flat and pitiless to the world's edge. Men do not love the sea; they dare it, and boast of the daring after.</p>`,
            [{ text: 'Turn away', run: (api) => api.back() }],
          ),
      },
    ],
    go: () => [
      { to: 'shore_wrack', label: 'Pick along the tide-line' },
      { to: 'shore_ship', label: 'Go to your ship and gear' },
      { to: 'shore_dune', label: 'Climb toward the warden' },
    ],
  },

  shore_wrack: {
    region: 'shore',
    title: 'The Tide-Line',
    art: 'A storm-strewn tide-line of dark wet sand: tangled bladder-wrack, a snapped oar, a pale fish skull, and a rune-carved stick of driftwood half-buried in the sand, cold grey surf behind',
    long: () =>
      `<p>The tide has left its hoard: bladder-wrack, a broken oar, a fish's pale skull — and, half-buried in the wet sand, a <b>stick of wood scratched with runes</b>.</p>`,
    short: () => `<p>The wrack lies scattered; the rune-stick still juts from the sand.</p>`,
    look: (s) => [
      {
        id: 'k_whale',
        label: 'The rune-carved stick',
        done: () => has(s, 'k_whale'),
        run: (api) =>
          api.examine(
            'The Rune-Stick',
            `<p>You brush off the sand. Two runes: <span class="oe">hwæl-weg</span> — <i>hwæl</i>, whale; <i>weg</i>, road. <b>Whale-road.</b> Two plain words welded into one image for a thing too vast to name plainly.</p><p>The poets call such a name a <em class="kenning">kenning</em>; "whale-road" means the sea.</p>`,
            [
              {
                text: 'Take the word into your keeping',
                meta: 'gather a kenning',
                run: (api) => {
                  api.raiseFaculty('tongue');
                  api.give({
                    id: 'k_whale',
                    ico: '🌊',
                    name: 'whale-road',
                    desc: "A poet's name for the sea. Speak it where plain words will not open a door.",
                  });
                  api.journal(
                    "The poets' way of naming",
                    'The old verse names a thing by what it does, not what it is — the sea becomes the "whale-road". Such a name is a kenning.',
                  );
                  api.win(
                    `Your first such name, gathered like gold.<span class="award">✦ Tongue-craft sharpens · whale-road kept</span>`,
                    cont(),
                  );
                },
              },
            ],
          ),
      },
      {
        id: 'flotsam',
        label: 'The broken oar and fish-skull',
        run: (api) =>
          api.examine(
            'Sea-Wrack',
            `<p>An oar snapped clean — some other crew's bad day. The sea keeps what it takes and gives back only litter and warnings.</p>`,
            [{ text: 'Leave it', run: (api) => api.back() }],
          ),
      },
    ],
    go: () => [{ to: 'shore_surf', label: 'Back to the surf-line' }],
  },

  shore_ship: {
    region: 'shore',
    title: 'Your Ship',
    art: 'A dark-age longship grounded on sand with seawater draining from its strakes, a snarling carved dragon-prow, war-gear and a boar-crested helm stacked beside it, an old harper seated cross-legged by the keel',
    long: () =>
      `<p>Your longship leans on the sand, sea-water draining from its strakes; a beast's head snarls from the <b>carved prow</b>. Your <b>war-gear</b> is stacked beside it, and your <b>scop</b> sits cross-legged near the keel, harp on his knees.</p>`,
    short: () => `<p>The ship drains on the sand, gear stacked beside it, the scop dozing near the prow.</p>`,
    people: () => [{ id: 'scop', label: 'Your scop', meta: 'poet & companion', run: (api) => talkScop(api) }],
    look: (s) => [
      {
        id: 'gear',
        label: 'Your war-gear',
        done: () => !!s.flags.saw_gear,
        run: (api) =>
          api.examine(
            'Your War-Gear',
            `<p>Ring-mail "woven by Weland", a boar-crested helm, a bright sword. A warrior is read by his gear — and bound by it. For such treasures a lord buys loyalty, and that loyalty is repaid in deeds, even unto death.</p>`,
            [
              {
                text: 'Take up your gear',
                meta: 'worth remembering',
                run: (api) => {
                  api.raiseFaculty('lore');
                  api.flag('saw_gear');
                  api.journal(
                    'The bond of lord and man',
                    'A lord gives gold, gear and a hearth-seat; the warrior repays with loyalty and his life. This bond — the comitatus — holds the hall-world together.',
                  );
                  api.win(
                    `You shoulder your gear, and the weight of what gear <i>means</i> here.<span class="award">✦ Lore deepens · a thread set in your journal</span>`,
                    cont(),
                  );
                },
              },
            ],
          ),
      },
      {
        id: 'prow',
        label: 'The carved prow',
        run: (api) =>
          api.examine(
            'The Prow',
            `<p>A beast's head snarls from the prow-post, to frighten the sea-spirits. It carried you across safe. Boast enough for any timber.</p>`,
            [{ text: 'Turn away', run: (api) => api.back() }],
          ),
      },
    ],
    go: () => [{ to: 'shore_surf', label: 'Back to the surf-line' }],
  },

  shore_dune: {
    region: 'shore',
    title: 'The Dune-Path',
    art: 'A narrow path between coastal dunes; a stern Danish coast-warden in mail blocks the way with a levelled spear, silhouetted black against towering storm-clouds, the grey sea far below',
    long: (s) =>
      `<p>The path narrows between the dunes. The <b>coast-warden</b> plants his spear across it and calls down a challenge in a tongue close to your own, yet not:</p><p>${wardenLine(s)}</p>`,
    short: (s) =>
      s.flags.readOE
        ? `<p>The warden stands aside, sweeping you up the path inland.</p>`
        : `<p>The warden still bars the track, his challenge unanswered.</p>`,
    perceive: (s) =>
      T(s) >= 2 && !s.flags.readOE
        ? {
            who: 'Tongue-craft stirs',
            text: 'his words come clear now — he asks what armoured men dare land on this coast. You could answer in kind.',
          }
        : null,
    people: (s) => [
      {
        id: 'warden',
        label: 'The Coast-Warden',
        meta: s.flags.readOE ? 'satisfied' : 'wary',
        run: (api) => talkWarden(api),
      },
    ],
    go: () => [
      { to: 'shore_surf', label: 'Back down to the surf-line' },
      {
        to: 'approach_cliff',
        label: 'Up the path, inland',
        locked: (s) => !s.flags.readOE,
        lockMsg: 'The warden bars the way until you answer his challenge.',
      },
    ],
  },

  /* ---------- APPROACH ---------- */
  approach_cliff: {
    region: 'approach',
    title: 'The Cliff-Road',
    art: 'A windswept cliff-road forking inland under a vast grey sky, a weathered rune-carved waymarker stone leaning at the fork, a smudge of distant hall-smoke on the northern horizon',
    long: () =>
      `<p>The land opens: a cliff-road winding north toward a smudge of hall-smoke. A weathered <b>waymarker stone</b> leans at the fork. A track bends west into a <b>wood</b>; eastward, a ruined <b>watchtower</b> keeps the headland; the road runs on north to <b>Heorot</b>.</p>`,
    short: () => `<p>The cliff-road forks: the wood west, the watchtower east, Heorot north.</p>`,
    look: (s) => [
      {
        id: 'waystone',
        label: 'The waymarker stone',
        done: () => !!s.flags.saw_waystone,
        run: (api) => {
          const txt = api.has('old_speech')
            ? `<p>The runes give themselves up easily now: a traveller's blessing, and the hall's name — <span class="oe">Heorot</span>, "the Hart". Whoever cut this wished the road-weary well.</p>`
            : `<p>Runes wind across the stone, but they will not yield their meaning to you yet.</p>`;
          api.examine('The Waymarker', txt, [
            {
              text: 'Walk on',
              run: (api) => {
                if (api.has('old_speech')) api.flag('saw_waystone');
                api.back();
              },
            },
          ]);
        },
      },
    ],
    go: () => [
      { to: 'shore_dune', label: 'Back down to the shore' },
      { to: 'wood_track', label: 'West into the wood' },
      { to: 'watchtower_keep', label: 'East to the watchtower' },
      { to: 'heorot_threshold', label: 'North to Heorot' },
    ],
  },

  watchtower_keep: {
    region: 'watchtower',
    title: 'The Watchtower',
    art: 'A ruined, abandoned dark-age timber watchtower on a windswept headland, cold dead hearth, rotted benches, a single black raven perched on the broken lintel, grey sea beyond',
    long: () =>
      `<p>A dead lord's tower, hearth cold, benches rotted, a single raven on the broken lintel. The men who held it are gone — to feud, or famine, or the sea.</p>`,
    short: () => `<p>The cold tower keeps its lonely vigil over the grey water.</p>`,
    perceive: (s) =>
      I(s) >= 1
        ? {
            who: 'Insight stirs',
            text: 'this ruin is what waits for any hall whose bond of loyalty fails — the very thing Heorot is fighting to keep at bay.',
          }
        : null,
    look: () => [
      {
        id: 'raven',
        label: 'The raven on the lintel',
        run: (api) =>
          api.examine(
            'The Raven',
            `<p>It watches you with one black eye, unafraid. The carrion-bird goes where men have died, and where they soon will. It does not hurry.</p>`,
            [{ text: 'Leave it to its watch', run: (api) => api.back() }],
          ),
      },
    ],
    acts: (s) => [
      {
        id: 'a#0',
        label: 'Reflect on the fate of a lordless hall',
        done: () => !!s.flags.lore_tower,
        run: (api) =>
          api.examine(
            'A Lordless Hall',
            `<p>You think on the bond that makes a hall: the lord gives gold and a hearth; the warriors give loyalty and their lives. Cut that bond and you get <i>this</i> — cold ash, and a raven for a king.</p>`,
            [
              {
                text: 'Carry the lesson north',
                meta: 'a hard truth',
                run: (api) => {
                  api.raiseFaculty('lore');
                  api.flag('lore_tower');
                  api.journal(
                    'What holds a hall together',
                    'A hall lives by the loyalty between lord and man. Where that loyalty dies, the hall falls to ruin — as this tower shows.',
                  );
                  api.win(
                    `You understand a little more of the world you are walking into.<span class="award">✦ Lore deepens</span>`,
                    cont(),
                  );
                },
              },
            ],
          ),
      },
    ],
    go: () => [{ to: 'approach_cliff', label: 'Back to the cliff-road' }],
  },

  wood_track: {
    region: 'wood',
    title: 'The Wood',
    art: 'Beneath dripping black oak trees, an old woodcutter sits on a stump honing a finely-made sword, thin shafts of cold light falling through the dark, ancient wood',
    long: () => `<p>Under dripping black oaks an old <b>woodcutter</b> sits on a stump, honing a sword far too fine for cutting wood.</p>`,
    short: () => `<p>The woodcutter still sits at his whetstone beneath the oaks.</p>`,
    people: (s) => [
      {
        id: 'woodcutter',
        label: 'The old woodcutter',
        meta: s.flags.k_blade ? 'spoken with' : 'a talker',
        run: (api) => talkWoodcutter(api),
      },
    ],
    look: () => [
      {
        id: 'oaks',
        label: 'The old oaks',
        run: (api) =>
          api.examine(
            'The Oaks',
            `<p>Older than any hall, these trees. They have watched kings come and go and have kept none of their names. Only the poets do that.</p>`,
            [{ text: 'Walk on', run: (api) => api.back() }],
          ),
      },
    ],
    go: () => [{ to: 'approach_cliff', label: 'Back to the cliff-road' }],
  },

  /* ---------- HEOROT (the hub) ---------- */
  heorot_threshold: {
    region: 'heorot',
    title: 'Heorot · The Threshold',
    art: 'The vast interior of Heorot, a great gabled Anglo-Saxon mead-hall, smoky and gold-lit but heavy with grief; high carved timber roof, long empty benches, a slumped old king on a distant throne',
    long: (s) =>
      s.flags.grendelSlain
        ? `<p>Heorot blazes with light and song. Grendel's torn arm hangs from the high gable as a trophy, and the Danes feast your name. Within, the <b>gift-throne</b>, the <b>benches</b>, the <b>high table</b>, and the <b>fire-pit</b>; a <b>high door</b> opens north toward the moors.</p>`
        : `<p>Smoke, gold, and grief. For twelve winters Grendel has emptied this hall by night. You take in the great room: the <b>gift-throne</b> where an old king sits slumped; the <b>benches</b> where a sour man watches you; the <b>high table</b> where the queen moves with the mead-cup; the <b>fire-pit</b> where your scop has found a seat.</p>`,
    short: (s) =>
      s.flags.grendelSlain
        ? `<p>The freed hall feasts. The throne, benches, high table, fire-pit, and the high door north all lie open.</p>`
        : `<p>The grieving hall waits: throne, benches, high table, and fire-pit around you.</p>`,
    perceive: (s) =>
      L(s) >= 2 && !s.flags.grendelSlain
        ? {
            who: 'Lore stirs',
            text: 'this hall is a stage of ritual — the gift-throne, the cup passed by rank, the seat each man keeps. To win here you must honour the forms, not merely the king.',
          }
        : null,
    go: (s) => {
      const a: ExitDef[] = [
        { to: 'heorot_throne', label: 'Approach the gift-throne' },
        { to: 'heorot_benches', label: 'Cross to the benches' },
        { to: 'heorot_table', label: 'Go to the high table' },
        { to: 'heorot_fire', label: 'Sit at the fire-pit' },
      ];
      if (s.flags.boastOK && !s.flags.grendelSlain)
        a.push({ to: 'heorot_night', label: 'As darkness falls, take your place for the watch', meta: 'the watch' });
      a.push({ to: 'approach_cliff', label: 'Step back out, south to the cliff-road' });
      a.push({
        to: 'fens_marsh',
        label: 'Out the high door, north to the moors',
        locked: (s) => !s.flags.grendelSlain,
        lockMsg: 'No road north until Grendel is dealt with.',
      });
      return a;
    },
  },

  heorot_throne: {
    region: 'heorot',
    title: 'Heorot · The Gift-Throne',
    art: 'An aged Danish king, Hrothgar, slumped on a high gift-throne heaped with golden arm-rings he has no heart to give, warm firelight glinting on the gold, weary sorrowful eyes',
    long: () => `<p>King <b>Hrothgar</b> sits on the high gift-throne, heaped with arm-rings he has not the heart to give. He lifts tired eyes to you.</p>`,
    short: () => `<p>Hrothgar watches you from the gift-throne.</p>`,
    perceive: (s) =>
      I(s) >= 1 && !s.flags.kenningOK
        ? {
            who: 'Insight stirs',
            text: 'his welcome hides shame — a king who cannot guard his own hall. He needs a hero, but needs his dignity kept too.',
          }
        : null,
    people: (s) => [
      {
        id: 'hrothgar',
        label: 'King Hrothgar',
        meta: s.flags.kenningOK ? 'has received you' : 'measuring you',
        run: (api) => talkHrothgar(api),
      },
    ],
    look: (s) => [
      {
        id: 'throne',
        label: 'The gift-throne and its rings',
        done: () => !!s.flags.lore_throne,
        run: (api) =>
          api.examine(
            'The Gift-Throne',
            `<p>From this seat a king deals out rings and treasure to his men. He is the <i>ring-giver</i>; his gifts buy loyalty, and loyalty is repaid in blood. This is the engine of the whole hall-world.</p>`,
            [
              {
                text: 'Mark the meaning of the gold',
                meta: 'a thread of lore',
                run: (api) => {
                  api.raiseFaculty('lore');
                  api.flag('lore_throne');
                  api.journal(
                    'The ring-giver',
                    'A lord is a "ring-giver": he binds warriors to him with gifts of treasure. To take his gold is to owe him your life.',
                  );
                  api.win(
                    `You see the gold for what it is — a chain of obligation, freely worn.<span class="award">✦ Lore deepens</span>`,
                    cont(),
                  );
                },
              },
            ],
          ),
      },
    ],
    go: () => [{ to: 'heorot_threshold', label: 'Back to the threshold' }],
  },

  heorot_benches: {
    region: 'heorot',
    title: 'Heorot · The Benches',
    art: 'Mead-benches in a smoky hall lined with watching warriors over their cups; one envious, drink-soured man, Unferth, glares with open resentment from among them',
    long: () =>
      `<p>Warriors watch you over their cups. One, sour with drink and envy, has not stopped staring — <b>Unferth</b>, they call him, a man with a name and a grudge.</p>`,
    short: () => `<p>Unferth broods on the benches; the warriors watch.</p>`,
    perceive: (s) =>
      I(s) >= 1 && !s.flags.flyteOK
        ? {
            who: 'Insight stirs',
            text: 'his glare is envy, not hatred — he fears being eclipsed. A taunt turned, not returned, will undo him.',
          }
        : null,
    people: (s) => [
      {
        id: 'unferth',
        label: 'Unferth, the staring one',
        meta: s.flags.flyteOK ? 'bested, and yours' : 'hostile',
        run: (api) => talkUnferth(api),
      },
    ],
    look: () => [
      {
        id: 'benches',
        label: 'The empty places on the benches',
        run: (api) =>
          api.examine(
            'The Empty Benches',
            `<p>Gaps along the mead-benches where men used to sit. Twelve winters of Grendel have thinned this company to grief. Each empty place is a song that ends too soon.</p>`,
            [{ text: 'Look away', run: (api) => api.back() }],
          ),
      },
    ],
    go: () => [{ to: 'heorot_threshold', label: 'Back to the threshold' }],
  },

  heorot_table: {
    region: 'heorot',
    title: 'Heorot · The High Table',
    art: 'A dignified Anglo-Saxon queen, Wealhtheow, moving among the mead-benches bearing a golden mead-cup in both hands, the hushed hall watching, firelight and gold',
    long: () =>
      `<p>Queen <b>Wealhtheow</b> moves among the benches bearing the gold mead-cup, offering it to each man in turn. She comes now toward you, and the hall watches to see how you receive her.</p>`,
    short: () => `<p>Wealhtheow waits with the mead-cup; the hall watches.</p>`,
    perceive: (s) =>
      I(s) >= 2
        ? {
            who: 'Insight stirs',
            text: "the cup is politics, not mere courtesy — she is weighing you, and guarding her sons' place. How you take it answers her.",
          }
        : null,
    people: (s) => [
      {
        id: 'wealhtheow',
        label: 'Queen Wealhtheow',
        meta: s.flags.cupOK ? 'honoured' : 'offering the cup',
        run: (api) => talkWealhtheow(api),
      },
    ],
    look: (s) => [
      {
        id: 'cup',
        label: 'The passing of the mead-cup',
        done: () => !!s.flags.lore_cup,
        run: (api) =>
          api.examine(
            'The Cup-Ritual',
            `<p>The queen carries the cup in strict order of rank, knitting the hall into one body. To be offered it is to be acknowledged; to take it rightly is to accept your place and your duty within the hall.</p>`,
            [
              {
                text: 'Understand the ritual',
                meta: 'a thread of lore',
                run: (api) => {
                  api.raiseFaculty('lore');
                  api.flag('lore_cup');
                  api.journal(
                    'The cup and the hall',
                    "The queen's passing of the mead-cup binds the hall by rank and courtesy. Accepting it is accepting your place and your pledge.",
                  );
                  api.win(
                    `You see the courtesy for the careful politics it is.<span class="award">✦ Lore deepens</span>`,
                    cont(),
                  );
                },
              },
            ],
          ),
      },
    ],
    go: () => [{ to: 'heorot_threshold', label: 'Back to the threshold' }],
  },

  heorot_fire: {
    region: 'heorot',
    title: 'Heorot · The Fire-Pit',
    art: 'A long fire-pit down the centre of a dark mead-hall, an old scop tuning a harp beside the flames, warriors gathered in the amber glow waiting to hear a boast',
    long: () =>
      `<p>Your <b>scop</b> has taken a place by the long fire and tunes his harp. Around it, warriors will look to hear your <b>boast</b> before the dark comes — if you are ready to swear one.</p>`,
    short: () => `<p>The fire burns low; your scop waits with his harp.</p>`,
    people: () => [{ id: 'scop2', label: 'Your scop, by the fire', meta: 'listen to his lay', run: (api) => talkScopLay(api) }],
    acts: (s) => [
      {
        id: 'a#0',
        label: 'Swear your boast before the hall',
        meta: 'the gielp',
        done: () => !!s.flags.boastOK,
        locked: !s.flags.flyteOK,
        lockMsg: 'No one heeds a boast from a warrior the hall has not yet measured against Unferth.',
        run: (api) => gateBoast(api),
      },
    ],
    go: () => [{ to: 'heorot_threshold', label: 'Back to the threshold' }],
  },

  heorot_night: {
    region: 'heorot',
    title: 'Heorot · The Night-Watch',
    art: 'A pitch-dark mead-hall at midnight, the great door torn from its hinges, the towering monstrous shadow of Grendel filling the doorway, eyes glowing like furnace-coals',
    long: () =>
      `<p>The fires sink to embers; the Danes withdraw, leaving the hall to you. You lie in your war-gear among your men and wait. Near midnight the great door bursts from its hinges — <b>Grendel</b> fills the dark, eyes like furnace-coals.</p>`,
    short: () => `<p>The dark hall waits, and something is coming to its door.</p>`,
    acts: (s) => [
      { id: 'a#0', label: 'Meet Grendel', meta: 'the deed', done: () => !!s.flags.grendelSlain, run: (api) => gateGrendel(api) },
    ],
    go: () => [{ to: 'heorot_threshold', label: '(withdraw — back to the threshold)' }],
  },

  /* ---------- FENS ---------- */
  fens_marsh: {
    region: 'fens',
    title: 'The Fens',
    art: 'A rotting northern marsh of black pools and drifting mist under a sickly sky, a grim cairn of bones rising from the mud, a dark haunted mere on the far horizon',
    long: () =>
      `<p>North of the freed hall the land rots into marsh — black pools, mist, the reek of old death. A <b>cairn of bones</b> rises from the mud. Far ahead lies a dark <b>mere</b>, where (Hrothgar has warned you) Grendel's mother waits to avenge her son.</p>`,
    short: () => `<p>The marsh stretches grey and stinking; the bone-cairn and the dark mere lie ahead.</p>`,
    perceive: (s) =>
      I(s) >= 2
        ? {
            who: 'Insight stirs',
            text: 'this desolation is Grendel himself — kin of Cain, cast out from every warm hall to the cold margins. Monster and landscape are one grief.',
          }
        : null,
    look: (s) => [
      {
        id: 'k_bone',
        label: 'The bone cairn',
        done: () => has(s, 'k_bone'),
        run: (api) =>
          api.examine(
            'The Bone-Cairn',
            `<p>A rune-stone among the bones names the dead not as corpses but as emptied <span class="oe">bān-hūs</span> — "bone-houses": the body as a dwelling the spirit has left.</p>`,
            [
              {
                text: 'Take the word; mark the grief',
                meta: 'gather a kenning',
                run: (api) => {
                  api.raiseFaculty('tongue');
                  api.give({ id: 'k_bone', ico: '💀', name: 'bone-house', desc: 'The body, imagined as the dwelling of the soul.' });
                  api.journal(
                    "The poets' way of naming",
                    'Another kenning: the body is the "bone-house". The verse finds beauty even in the grave.',
                  );
                  api.win(`<em>Bone-house</em> joins your store of words.<span class="award">✦ Tongue-craft sharpens</span>`, cont());
                },
              },
            ],
          ),
      },
    ],
    acts: (s) => [
      {
        id: 'a#0',
        label: 'Consider what Grendel is',
        done: () => !!s.flags.ins_outcast,
        run: (api) =>
          api.examine(
            'Kin of Cain',
            `<p>The Danes name Grendel a descendant of Cain — the first kin-slayer — exiled from God and from the joys of the hall. He raids the mead-hall because he is shut out of it forever. His evil is also an endless, envious grief.</p>`,
            [
              {
                text: 'Hold that thought',
                meta: 'a deeper sight',
                run: (api) => {
                  api.raiseFaculty('insight');
                  api.flag('ins_outcast');
                  api.journal(
                    'Grendel the outcast',
                    'Grendel is no mere beast: kin of Cain, exiled from hall and hearth. His rage is the fury of one shut out of all warmth and fellowship.',
                  );
                  api.win(
                    `You begin to see the monster as the poem sees him — a creature of exile and envy.<span class="award">✦ Insight deepens</span>`,
                    cont(),
                  );
                },
              },
            ],
          ),
      },
    ],
    go: () => [
      { to: 'heorot_threshold', label: 'Back south to the hall' },
      { to: 'mere_edge', label: 'North, to the haunted mere' },
    ],
  },

  /* ---------- MERE (capstone) ---------- */
  mere_edge: {
    region: 'mere',
    title: 'The Haunted Mere',
    art: 'A black, still mere beneath a leaning, blood-streaked cliff, gnarled trees bending away as if in fear, something vast moving deep below the surface, a lone warrior poised to dive with a sword sheathed at his hip',
    long: () =>
      `<p>Black water beneath a leaning, blood-streaked cliff; the trees bend away as if in fear. Something vast moves far below. At your hip hangs <b>Hrunting</b>, the sword Unferth lent you. Here you must dive to face Grendel's mother in her hall beneath the flood.</p>`,
    short: () => `<p>The black mere waits; the dive lies before you.</p>`,
    acts: (s) => [
      { id: 'a#0', label: 'Dive into the mere', meta: 'the descent', done: () => !!s.flags.motherSlain, run: (api) => gateMother(api) },
    ],
    go: () => [{ to: 'fens_marsh', label: 'Step back from the water' }],
  },
};
