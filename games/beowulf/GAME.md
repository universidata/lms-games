# The Whale-Road — A Beowulf Saga · Game Reference

A plain-language description of everything in `index.html`: the world, the people, every
interaction, every graded encounter, and how it all connects. This is the **content reference** —
read it to understand *what the game is* without reverse-engineering the code. (Phase-2 note:
this is also the inventory the content-pack schema will eventually have to express.)

---

## 1. Premise & scope

You are **Beowulf**, a young Geat warrior, newly landed on the coast of the Danes. Their great
hall **Heorot** has been emptied night after night for twelve winters by the monster **Grendel**.
You have crossed the sea to kill him and to win the one thing that outlasts a warrior — a **name
the singers will carry**.

The slice covers **Act I of the poem**: arrival → winning your place in Heorot → killing Grendel →
following the feud north into the fens and down into the haunted mere to kill **Grendel's mother**.
The poem's Act III (the dragon, fifty years later) is deliberately **not** here; the ending nods to
it as "another song."

The whole game is a single static HTML file. Title bar reads **"The Whale-Road"**; the hero tag
reads *"Beowulf · a young Geat"* and shows your **Word-fame**. The map is titled **"The Realm of
the Danes."**

**The fantasy:** you don't *study* the poem — you walk into its world as someone for whom
understanding it is literally power. Knowing the old speech opens a barred road; knowing the
poets' way of naming wins a king; reading a man's hidden motive wins a duel of words.

---

## 2. The hero's faculties

Four faculties — the game's renamed learning objectives. Each rises only by **use** (capped at 5),
gates some content at thresholds, and continuously changes what you can **perceive**. They are
shown to the player on the **Hero** sheet with an in-world gloss; the objective mapping is never
surfaced.

| Faculty | Starts | In-world meaning | The objective underneath |
|---|---|---|---|
| **Tongue-craft** | 1 | Your ear for the old speech and the poets' hidden names for things. | Kennings & Old English diction — naming a thing by its *deed*, not its name. |
| **Verse-sense** | 1 | Your feel for the music of a line — its beat and the chime of matched sounds. | Alliterative meter. |
| **Lore** | 1 | What you know of how the hall-world works: oaths, honour, the lord–warrior bond. | Anglo-Saxon heroic society & its values (comitatus, ring-giver, ritual, the heroic code). |
| **Insight** | 0 | Your sight for what lies beneath — a man's true motive, the meaning under an omen. | Thematic / character interpretation (motive, theme, mortality, exile). |

Faculties power the **perception reveals** in §9 — passive callouts that appear once a faculty
crosses a threshold, showing you meaning you were previously *blind* to (never *blocked* by).

---

## 3. Word-fame (the currency)

A single progression currency, **Word-fame**, unifying XP / reputation / theme. **Starts at 3.**
It is never spent — it only climbs, and it is the thing the ending pays off ("a name the singers
will carry. Word-fame: N"). It rises only on the **graded encounters**:

| Deed | Word-fame |
|---|---|
| Answer the coast-warden in the old tongue | +1 |
| Greet Hrothgar in kennings | +1 |
| Win the flyting against Unferth | +1 |
| Receive the queen's cup rightly | +1 |
| Swear your boast in a true alliterating line | +1 |
| Kill Grendel bare-handed | +2 |
| Kill Grendel's mother in the mere | +2 |

Maximum reachable: **12** (3 start + 9). Ungraded gathering and examining give **no** Word-fame —
they give faculty growth, items, or pure lore/texture.

---

## 4. The world (regions, map, region-gates)

The world is a graph of **7 regions**, drawn on the right-hand **fog-of-war map** (only discovered
regions show; undiscovered but noticed neighbours show as a `?` stub; the current region pulses;
barred edges show in blood-red dashes). Layout is roughly a vertical north–south line, shore at the
bottom, the mere at the top.

```
        The Haunted Mere      (capstone)
              |   (barred until Grendel slain)
          The Fens
              |   (barred until Grendel slain)
          Heorot           (the hub)
        /     |     \
The Watchtower | The Wood
        \     |     /
        The Approach
              |   (barred until you answer the warden)
          The Shore         (start)
```

**Region connections (edges):**
- Shore ↔ Approach
- Approach ↔ Shore, Watchtower, Wood, Heorot
- Watchtower ↔ Approach · Wood ↔ Approach (two optional side-pockets off the Approach)
- Heorot ↔ Approach, Fens
- Fens ↔ Heorot, Mere
- Mere ↔ Fens

**Region-gates (the three hard locks on the spine):**

| Edge | Barred until | In-world message |
|---|---|---|
| Shore → Approach | you've answered the warden (`readOE`) | "The coast-warden bars the road inland." |
| Heorot → Fens | Grendel is slain (`grendelSlain`) | "No road north until the hall is freed of Grendel." |
| Fens → Mere | Grendel is slain (`grendelSlain`) | "The dread water lies beyond — not yet." |

The Watchtower and the Wood are **optional** — pure exploration that rewards lore/texture and one
kenning, off the critical path.

---

## 5. Items (satchel)

Items are dual-purpose: **keys** (understanding made into access, marked in the satchel) and
**trophies** (proof of deeds). Kennings are kept as items too — a "store of words."

| Item | Type | Where you get it | What it's for |
|---|---|---|---|
| **whale-road** 🌊 | kenning | Rune-stick on the tide-line | A poet's name for the sea; gathered lore (recalled when greeting Hrothgar). |
| **The Old Speech** 📜 | **key** | Answering the warden's challenge | Lets you read carved runes (e.g. the waymarker); narratively the thing that opens the road north. |
| **battle-light** ⚔️ | kenning | The woodcutter in the Wood | A poet's name for the sword; gathered lore. |
| **Hrunting** 🗡️ | **key** | Winning the flyting (Unferth lends it) | Carried to the mere — where it famously *fails*, and is spent. |
| **bone-house** 💀 | kenning | Rune-stone on the bone-cairn in the fens | The body as the dwelling of the soul; gathered lore. |
| **Grendel's Arm** 🦾 | trophy | Killing Grendel | Hung from Heorot's gable; proof of the deed. |
| **The Giant Hilt** ⚒️ | trophy | Killing Grendel's mother | The hilt of the giant-forged blade that melted in her blood. |
| **Grendel's Head** 💀 | trophy | Killing Grendel's mother | Cut from his corpse, carried back as proof. |

---

## 6. NPCs

NPCs carry the teaching and the drama. Each has a persona, a first-meeting interaction and a
changed state after you've "won" them, and (for the Heorot four) a faculty-gated perception that
reveals their hidden motive.

- **Your scop** (poet & companion) — travels at your side the whole game. Two roles: at the ship
  he gives general "be watchful" advice and can point you onward; by the fire in Heorot he sings a
  lay that teaches **alliteration** (gather Verse-sense). He is also the always-available
  **companion compass** (the "Ask your scop" footer; see §10) and the voice of the opening/ending.
- **The Coast-Warden** (wary → satisfied) — bars the only road inland with a challenge in the old
  tongue. The first gate: answer him in his own speech.
- **The old woodcutter** (a talker) — optional, in the Wood. Honing a too-fine sword, he teaches
  the kenning **battle-light** and warns of the grief waiting north.
- **King Hrothgar** (measuring you → has received you) — on the gift-throne, heaped with rings he
  hasn't the heart to give. Tests whether you know the **poets' way of naming** (kennings). His
  hidden note (Insight): his welcome hides the **shame** of a king who can't guard his own hall.
- **Unferth** (hostile → bested, and yours) — a warrior sour with envy. Picks a **flyting** (a
  duel of words) over your lost swimming-match with Breca. His hidden note (Insight): his glare is
  **envy, not hatred** — he fears being eclipsed; turn the charge, don't return it. Bested, he
  lends you his sword **Hrunting**.
- **Queen Wealhtheow** (offering the cup → honoured) — carries the gold mead-cup through the hall
  by rank. How you receive it answers her. Her hidden note (Insight): the cup is **politics**, not
  courtesy — she is weighing you and guarding her sons' place.

---

## 7. The world, place by place

Each region is a small sub-graph of **nodes**. A node names what's notable in its prose (no
"look around" button — everything notable is already a button), then offers actions grouped
**People / Deeds / Look closer / Go**. First visit gives full prose; return visits give a short
line. Below, each node lists its interactions and what they yield.

### The Shore — *start*

**The Surf-Line** (entry). Your grounded longship behind you; grey sea, grey sky.
- *Look:* **the sea** — flavor only ("men do not love the sea; they dare it").
- *Go:* the tide-line · your ship · up the dune toward the warden.

**The Tide-Line.** The tide's leavings — and a rune-carved stick.
- *Look:* **the rune-stick** → reads `hwæl-weg` = whale + road. Teaches the **kenning** and gathers
  **whale-road** (Tongue-craft +). · **broken oar & fish-skull** — flavor only.
- *Go:* back to the surf-line.

**Your Ship.** Hull draining; your war-gear stacked; your scop dozing by the prow.
- *People:* **your scop** → "look well before you trust your sword"; you can ask where to go (routes
  you to the compass) or let him doze.
- *Look:* **your war-gear** → the gear *means* the **lord–warrior bond (comitatus)**: a lord buys
  loyalty with gold and gear, repaid in deeds unto death (Lore +). · **the carved prow** — flavor.
- *Go:* back to the surf-line.

**The Dune-Path.** The coast-warden plants his spear across the only road inland and challenges
you in a tongue close to your own, yet not.
- *Perceive (Tongue-craft ≥ 2):* his words come clear — he asks what armoured men dare land here.
- *People:* **the Coast-Warden** → the first **gate** (see §8, Warden's Challenge).
- *Go:* back to the surf-line · **up the path inland** — *barred until you answer the warden.*

### The Approach

**The Cliff-Road.** The land opens; a waymarker stone leans at a fork.
- *Look:* **the waymarker stone** → if you carry **The Old Speech**, the runes give up a traveller's
  blessing and the hall's name, *Heorot* ("the Hart"); otherwise the runes won't yield yet.
  (Reading-reward only; no faculty bump.)
- *Go:* back to the shore · west into the **Wood** · east to the **Watchtower** · north to **Heorot**.

**The Watchtower** *(optional side-pocket).* A dead lord's tower, hearth cold, one raven on the
lintel.
- *Perceive (Insight ≥ 1):* this ruin is what waits for any hall whose bond of loyalty fails — the
  very thing Heorot is fighting to keep at bay.
- *Look:* **the raven** — flavor (the carrion-bird goes where men have died).
- *Deeds:* **Reflect on the fate of a lordless hall** → cut the lord–man bond and you get *this*,
  cold ash and a raven for a king (Lore +).
- *Go:* back to the cliff-road.

**The Wood** *(optional side-pocket).* An old woodcutter hones a sword far too fine for cutting
wood.
- *People:* **the old woodcutter** → teaches the kenning **battle-light** (`beado-lēoma`,
  Tongue-craft +); a second option asks after the road ahead (warns of Heorot's night-terror).
- *Look:* **the old oaks** — flavor (kings come and go; only poets keep their names).
- *Go:* back to the cliff-road.

### Heorot — *the hub*

**Heorot · The Threshold.** The great room. *Before* Grendel: smoke, gold, and grief — the throne
with a slumped old king, the benches with a sour watcher, the queen with the cup, the fire where
your scop has found a seat. *After* Grendel: the hall blazes, Grendel's arm hangs from the gable,
the Danes feast your name, and the high door north stands open.
- *Perceive (Lore ≥ 2, before Grendel):* the hall is a stage of ritual — throne, cup-by-rank, kept
  seats; to win here, honour the **forms**, not merely the king.
- *Go:* the gift-throne · the benches · the high table · the fire-pit · (once you've sworn your
  boast) **take your place for the night-watch** · step back south to the cliff-road · **out the
  high door north to the moors** — *barred until Grendel is dealt with.*

**Heorot · The Gift-Throne.** King Hrothgar on his ring-heaped seat.
- *Perceive (Insight ≥ 1, before you've won him):* his welcome hides shame — he needs a hero but
  needs his dignity kept.
- *People:* **King Hrothgar** → the **gate**: greet him in kennings (see §8).
- *Look:* **the gift-throne and its rings** → the **ring-giver**: a lord binds warriors with
  treasure; to take his gold is to owe him your life (Lore +).
- *Go:* back to the threshold.

**Heorot · The Benches.** Warriors over their cups; Unferth, sour with envy, won't stop staring.
- *Perceive (Insight ≥ 1, before the flyting):* his glare is envy, not hatred — a taunt *turned*,
  not returned, will undo him.
- *People:* **Unferth** → the **flyting gate** (see §8).
- *Look:* **the empty places on the benches** — flavor (twelve winters of Grendel; each gap a song
  that ends too soon).
- *Go:* back to the threshold.

**Heorot · The High Table.** Queen Wealhtheow comes toward you with the gold mead-cup; the hall
watches how you receive her.
- *Perceive (Insight ≥ 2):* the cup is politics, not courtesy — she is weighing you and guarding
  her sons' place.
- *People:* **Queen Wealhtheow** → the **cup-ritual gate** (see §8).
- *Look:* **the passing of the mead-cup** → the cup, carried in strict rank, knits the hall into
  one body; to take it rightly is to accept your place and duty (Lore +).
- *Go:* back to the threshold.

**Heorot · The Fire-Pit.** Your scop tunes his harp; the warriors will want your boast before dark.
- *People:* **your scop, by the fire** → sings a lay and teaches **alliteration** — matched opening
  sounds across the line (Verse-sense +).
- *Deeds:* **Swear your boast before the hall** (the *gielp*) → the **construction gate** (see §8).
  *Locked until you've bested Unferth* ("No one heeds a boast from a warrior the hall has not yet
  measured against Unferth").
- *Go:* back to the threshold.

**Heorot · The Night-Watch.** *(Reachable only after the boast is sworn.)* The Danes withdraw and
leave the hall to you. Near midnight the door bursts and Grendel fills the dark.
- *Deeds:* **Meet Grendel** → the **Grendel gate** (see §8). On victory: dawn breaks, you return to
  the threshold, the hall is freed, and the road north opens.
- *Go:* withdraw back to the threshold.

### The Fens — *north of the freed hall*

**The Fens.** The land rots into marsh; a cairn of bones; far ahead the dark mere where Grendel's
mother waits to avenge her son.
- *Perceive (Insight ≥ 2):* this desolation *is* Grendel — kin of Cain, cast out from every warm
  hall to the cold margins; monster and landscape are one grief.
- *Look:* **the bone-cairn** → a rune-stone names the dead as emptied `bān-hūs`, "bone-houses";
  gathers the kenning **bone-house** (Tongue-craft +).
- *Deeds:* **Consider what Grendel is** → the Danes name him a descendant of **Cain**, exiled from
  God and the joys of the hall; his evil is also an endless, envious grief (Insight +).
- *Go:* back south to the hall · north to the haunted mere.

### The Haunted Mere — *capstone*

**The Haunted Mere.** Black water under a blood-streaked cliff; something vast moves below.
Hrunting hangs at your hip. Here you must dive.
- *Deeds:* **Dive into the mere** → the **capstone gate** (see §8). On victory, you rise alive and
  the **ending** is sung.
- *Go:* step back from the water.

---

## 8. The graded encounters (gates)

The minority of interactions that are *graded*. Each is tagged to a faculty, teaches its concept
on success, and on failure gives in-fiction corrective feedback and lets you retry — **no lose
state, ever**. Every one has a no-penalty path (ask to learn / reflect / a hint, or simply trying
again).

| # | Encounter | Where | Type | Faculty | How you pass | Fail-forward / safe path |
|---|---|---|---|---|---|---|
| 1 | **The Warden's Challenge** | Dune-Path | Apply / recognition (2-choice) | Tongue-craft | Choose to answer plainly & truly (armed Geats, friends to Hrothgar) → gain **The Old Speech**, the road north opens. | Drawing steel fails harmlessly: "Meet his words with words." Earlier dialogue offers to have the scop translate (hint). |
| 2 | **Greeting Hrothgar** | Gift-Throne | Recognition | Tongue-craft | Pick the kenning-rich greeting ("whale-road… foamy-necked ship… gold-hall"). | Plain words → he frowns and teaches what a kenning is; **"teach me first"** spells out three kennings. Then retry. |
| 3 | **The Flyting** | Benches | **Interpretation (free-text)** | Insight | Type a reframing of the Breca "failure" — recast it as nights battling sea-monsters in the freezing dark (currently checked by keyword + length ≥ 6 words). | Trading insult for insult lands flat: "A flyting is won by reinterpreting the charge, not returning it." Retry. Reward: **Hrunting**. |
| 4 | **The Cup-Ritual** | High Table | Recognition / ritual | Lore | Take the cup with both hands, drink, pledge your life, return it with thanks. | Snatching it / waving it away both fail harmlessly with a lesson on what the cup *means*. Retry. |
| 5 | **The Boast (gielp)** | Fire-Pit | **Construction** | Verse-sense | Compose a two-word half-line whose words share an opening sound (e.g. *grapple* & *Grendel*). Pattern-checked. | Mismatched sounds "clatter without music"; it explains alliteration and lets you forge it again. *Gate is locked until #3 is won.* |
| 6 | **Grendel** | Night-Watch | Synthesis (heroic-code recognition) | Lore + Insight | Cast the sword aside and meet the unarmed monster bare-handed, as honour demands. → **Grendel's Arm**, hall freed (+2 fame). | Seizing steel fails ("no ordinary sword can harm him" *and* you forfeit honour); a third option reflects with no penalty. Retry. |
| 7 | **Grendel's Mother (capstone)** | The Mere | **Synthesis / capstone** | Insight + Lore | Hrunting *fails for the first time in its life*; cast aside the borrowed heirloom and seize the giant-forged sword — trust your own strength, not a borrowed name. → **Giant Hilt + Grendel's Head**, +2 fame, the ending. | Striking on with Hrunting rings off her hide uselessly: "A borrowed reputation will not save you here." Retry. |

**The Hrunting through-line (the standout craft beat):** winning the flyting (#3) earns Hrunting by
reputation; the mere (#7) makes that same famed blade *fail*, forcing you to win by your own deed.
Inherited name vs. earned deed — a consequence that spans the whole act and embodies the Insight
objective.

---

## 9. Perception reveals (passive, faculty-gated)

These appear as highlighted callouts the moment a faculty is high enough — you *see more because
you know more*. None are required; they reward investment in a faculty with deeper sight.

| Where | Needs | What you suddenly perceive |
|---|---|---|
| Dune-Path | Tongue-craft ≥ 2 | The warden's foreign words resolve — you could answer in kind. |
| Watchtower | Insight ≥ 1 | The ruin is the fate of any hall whose loyalty-bond fails. |
| Heorot Threshold | Lore ≥ 2 (pre-Grendel) | The hall is a stage of ritual; honour the forms. |
| Gift-Throne | Insight ≥ 1 (pre-greeting) | Hrothgar's welcome hides a king's shame. |
| Benches | Insight ≥ 1 (pre-flyting) | Unferth's glare is envy; turn the charge, don't return it. |
| High Table | Insight ≥ 2 | The cup is politics; how you take it answers the queen. |
| The Fens | Insight ≥ 2 | The desolation *is* Grendel — exile and grief made landscape. |

In-scene hints of the same kind also appear inside the flyting (Insight ≥ 1), the boast
(Verse-sense ≥ 1), and the mere (Insight ≥ 1).

---

## 10. The companion compass (Ask your scop)

A footer button on every node. The scop gives a soft, in-fiction nudge tuned to where you are and
what you still need — never a hard objective marker:

- **Shore (warden unanswered):** steel won't open the road; listen for roots you know; the
  tide-line may teach a word — and once you have the words, answer him in his own tongue.
- **Shore (general):** look to the tide-line and your gear before climbing to meet an armed man;
  what you gather you may spend at a barred door.
- **Approach:** the wood and the old tower are worth a look, but Heorot lies north.
- **Heorot (pre-Grendel)** — steps you in order: first win the king (greet as a poet);
  then out-think Unferth; then receive the queen's cup; then swear your boast and keep the watch.
- **Heorot (freed):** Hrothgar speaks of a second terror in the fens; the feud isn't finished.
- **Fens:** read this grim place before going on; even the monster's grief has meaning.
- **Mere:** the hardest water you'll ever swim — trust your own arm, not a borrowed name.

---

## 11. Opening invocation & ending

**Opening ("Hwæt!").** A fictional invocation that teaches the goal and the controls *as fiction*:
you are Beowulf; Grendel empties Heorot; you crossed the sea to win a name; **Walk** the paths,
**Look closely** (the old speech is carved into things; a reader sees further), **Speak** with
people (a wise word opens what a blade can't), what you gather you carry, some doors open only to
the right understanding, and if the road feels dark, **ask the scop**. It's always re-readable via
the sidebar's **"Hear the song again" → The Tale** modal.

**Ending ("The Saga Is Sung").** Reached by surviving the mere. You return to Heorot with Grendel's
head and the giant hilt; the hall roars your name; your scop sings *your* saga back to you (a verse
recapping the deeds you actually did — reading the old tongue, answering envy with wisdom, the
binding boast, the bare-handed fight, the descent into the black water). It states your final
**Word-fame**, and closes by deferring the dragon and your old age to "another song." A button
re-reads the saga from the start.

---

## 12. The critical path & dependencies

The **mandatory spine** (everything else is optional texture):

1. **Answer the warden** (`readOE`) → unlocks Shore → Approach and gains The Old Speech.
2. Reach **Heorot**.
3. **Win the flyting** (`flyteOK`) → required because it unlocks the boast (and grants Hrunting).
4. **Swear the boast** (`boastOK`) → required because the Night-Watch only appears once it's sworn.
5. **Kill Grendel** (`grendelSlain`) → unlocks Heorot → Fens and Fens → Mere.
6. Reach the **Mere** and **kill Grendel's mother** (`motherSlain`) → the ending.

**Optional (texture, lore, and Word-fame, but not required to finish):** gathering the three
kennings (whale-road, battle-light, bone-house), the war-gear and watchtower lore, greeting
**Hrothgar** in kennings, receiving **Wealhtheow's** cup, the scop's **lay**, and the fens
reflection on Grendel. These build faculties (which unlock perception) and Word-fame, and carry
most of the teaching — but the win condition routes only through the six spine steps above.

---

## 13. Notes for the engine extraction (Phase 2)

Honest observations to carry forward when this becomes a content pack:

- **The flyting "interpretation" gate is faked.** It's a keyword-regex + word-count check, not a
  rubric-scored free-text evaluation. This is the one encounter type that wants a runtime LLM; the
  current check is a placeholder and will pass nonsense that happens to contain the keywords.
- **Two set-pieces are off the spine.** Greeting Hrothgar (`kenningOK`) and the cup (`cupOK`) are
  *optional* — you can finish without them. If the design intends the king's welcome to be
  mandatory, the gating doesn't enforce it. (Worth a deliberate decision, not a silent fix.)
- **The woodcutter's "already spoken" state never triggers.** Gathering *battle-light* gives the
  item but doesn't set the `k_blade` flag the dialogue and node-label check, so the woodcutter keeps
  offering the kenning (and re-bumping Tongue-craft on each retake, up to the cap of 5). Minor, but
  real.
- **Fens → Mere is gated on `grendelSlain`, not on reaching the fens** — fine in practice (both
  open together once Grendel falls), but the two northern locks share one flag rather than chaining.
- **Faculty thresholds are all low (1–2).** With a max of 5 and most encounters bumping by 1,
  perception reveals trigger early; there's headroom the design isn't yet using.
