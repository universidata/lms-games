import type { StyleBible } from '../state/types';
import { ART_STYLE, PORTRAIT_STYLE, SCOP_ART } from './art';

// The style bible — all chrome the engine renders for this game. Engine code
// contains none of these strings.
export const style: StyleBible = {
  title: 'The Whale-Road',
  heroTag: 'Beowulf · a young Geat',
  currencyLabel: 'Word-fame',
  mapTitle: 'The Realm of the Danes',
  companionName: 'Your scop',
  companionMeta: 'companion · ask for guidance',
  companionArt: SCOP_ART,
  actionModalTitle: 'Your tale grows',
  artStyle: ART_STYLE,
  portraitStyle: PORTRAIT_STYLE,
  lexicon: {
    heroToolLabel: 'The Hero',
    heroTitle: 'The Measure of Beowulf',
    heroNote:
      'These are the makings of a hero. Each grows as you put it to use — and as it grows, the world shows you more: a keen ear hears meaning where others hear noise; deep lore reads a hall like an open hand.',
    satchelToolLabel: 'Satchel',
    satchelTitle: 'Your Satchel',
    satchelEmpty:
      'Empty for now. Walk the world and look closely at what you find; a warrior gathers more than gold.',
    satchelNote:
      'What you carry: names, tokens, and knacks gathered on the road. Some are keepsakes; others are keys — and the right one, spoken at the right door, has more power than a blade.',
    askToolSub: 'ask for guidance',
    taleTitle: 'The Tale',
    taleButton: 'Hear the song again',
    taleButtonSub: 'what this is & how to play',
  },
};
