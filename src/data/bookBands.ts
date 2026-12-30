export type BookBandId =
  | 'green'
  | 'orange'
  | 'turquoise'
  | 'purple'
  | 'gold'
  | 'white'
  | 'lime'
  | 'brown'
  | 'grey'
  | 'dark-blue'
  | 'dark-red';

export interface BookBand {
  id: BookBandId;
  name: string;
  oxfordLevel: string;
  colourHex: string;
  badgeBg: string;
  badgeText: string;
  wordCountGuide: string;
  textFeatures: string;
}

export const BOOK_BANDS: BookBand[] = [
  {
    id: 'green',
    name: 'Green',
    oxfordLevel: 'Level 5',
    colourHex: '#15803D',
    badgeBg: 'bg-green-100 border-green-300',
    badgeText: 'text-green-900',
    wordCountGuide: '60–85 words',
    textFeatures:
      'Simple, familiar sentences with regular phonics blends, common exception words, and clear dialogue cues.',
  },
  {
    id: 'orange',
    name: 'Orange',
    oxfordLevel: 'Level 6',
    colourHex: '#EA580C',
    badgeBg: 'bg-orange-100 border-orange-300',
    badgeText: 'text-orange-900',
    wordCountGuide: '75–100 words',
    textFeatures:
      'Varied sentence openers, two-syllable vocabulary, speech marks, and straightforward cause-and-effect events.',
  },
  {
    id: 'turquoise',
    name: 'Turquoise',
    oxfordLevel: 'Level 7',
    colourHex: '#0D9488',
    badgeBg: 'bg-teal-100 border-teal-300',
    badgeText: 'text-teal-900',
    wordCountGuide: '85–115 words',
    textFeatures:
      'Extended sentences joined by connectives, richer descriptive verbs, and subtle clues to character feelings.',
  },
  {
    id: 'purple',
    name: 'Purple',
    oxfordLevel: 'Level 8',
    colourHex: '#7E22CE',
    badgeBg: 'bg-purple-100 border-purple-300',
    badgeText: 'text-purple-900',
    wordCountGuide: '95–125 words',
    textFeatures:
      'Longer narrative paragraphs, varied punctuation including exclamation/question marks, and early inference.',
  },
  {
    id: 'gold',
    name: 'Gold',
    oxfordLevel: 'Level 9',
    colourHex: '#CA8A04',
    badgeBg: 'bg-amber-100 border-amber-300',
    badgeText: 'text-amber-950',
    wordCountGuide: '105–135 words',
    textFeatures:
      'Multi-clause sentences, expressive dialogue, less predictable story turns, and developing literary vocabulary.',
  },
  {
    id: 'white',
    name: 'White',
    oxfordLevel: 'Level 10',
    colourHex: '#64748B',
    badgeBg: 'bg-slate-100 border-slate-300',
    badgeText: 'text-slate-900',
    wordCountGuide: '115–145 words',
    textFeatures:
      'Sustained silent reading stamina, fronted adverbials, figurative comparisons, and implicit character motives.',
  },
  {
    id: 'lime',
    name: 'Lime',
    oxfordLevel: 'Level 11',
    colourHex: '#65A30D',
    badgeBg: 'bg-lime-100 border-lime-300',
    badgeText: 'text-lime-950',
    wordCountGuide: '125–155 words',
    textFeatures:
      'More complex sentence structures, subject-specific vocabulary, and contrasting viewpoints within short extracts.',
  },
  {
    id: 'brown',
    name: 'Brown',
    oxfordLevel: 'Level 12',
    colourHex: '#92400E',
    badgeBg: 'bg-amber-100/90 border-amber-400',
    badgeText: 'text-amber-950',
    wordCountGuide: '130–165 words',
    textFeatures:
      'Layered narrative detail, varied clause order, inferential mood shifts, and accurate phrasing across commas.',
  },
  {
    id: 'grey',
    name: 'Grey',
    oxfordLevel: 'Level 13–14',
    colourHex: '#475569',
    badgeBg: 'bg-slate-200 border-slate-400',
    badgeText: 'text-slate-900',
    wordCountGuide: '140–175 words',
    textFeatures:
      'Sophisticated vocabulary, complex subordinate clauses, nuanced inference, and purposeful authorial tone.',
  },
  {
    id: 'dark-blue',
    name: 'Dark Blue',
    oxfordLevel: 'Level 15–16',
    colourHex: '#1D4ED8',
    badgeBg: 'bg-blue-100 border-blue-300',
    badgeText: 'text-blue-950',
    wordCountGuide: '150–185 words',
    textFeatures:
      'Demanding syntax, extended metaphor, multi-layered motives, and evaluative comprehension across paragraphs.',
  },
  {
    id: 'dark-red',
    name: 'Dark Red',
    oxfordLevel: 'Level 17–20',
    colourHex: '#991B1B',
    badgeBg: 'bg-red-100 border-red-300',
    badgeText: 'text-red-950',
    wordCountGuide: '160–200 words',
    textFeatures:
      'Upper KS2 fluency texts featuring mature vocabulary, rhetorical pacing, subtle irony, and synthesis questions.',
  },
];

export function getBookBand(bandId: string): BookBand {
  return BOOK_BANDS.find((band) => band.id === bandId) ?? BOOK_BANDS[0];
}
