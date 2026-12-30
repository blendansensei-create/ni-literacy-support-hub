import { BookBandId } from './bookBands';

export type ComprehensionQuestionType = 'Literal' | 'Inference' | 'Vocabulary';

export interface ComprehensionQuestion {
  type: ComprehensionQuestionType;
  question: string;
  sampleAnswer: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  bandId: BookBandId;
  wordCount: number;
  text: string;
  comprehensionQuestions: ComprehensionQuestion[];
  isAiGenerated?: boolean;
}

export interface BookCoverVisualStyle {
  coverFill: string;
  spineFill: string;
  ribbonFill: string;
  accentFill: string;
  inkFill: string;
  borderStroke: string;
}

/**
 * Clean coloured Book Cover / Badge SVG palette per UK Book Band so every
 * levelled passage renders like a mini UK primary reading scheme book.
 */
export const BOOK_COVER_SVG_STYLES: Record<BookBandId, BookCoverVisualStyle> = {
  green: {
    coverFill: '#F0FDF4',
    spineFill: '#15803D',
    ribbonFill: '#16A34A',
    accentFill: '#BBF7D0',
    inkFill: '#14532D',
    borderStroke: '#86EFAC',
  },
  orange: {
    coverFill: '#FFF7ED',
    spineFill: '#EA580C',
    ribbonFill: '#F97316',
    accentFill: '#FED7AA',
    inkFill: '#7C2D12',
    borderStroke: '#FDBA74',
  },
  turquoise: {
    coverFill: '#F0FDFA',
    spineFill: '#0D9488',
    ribbonFill: '#14B8A6',
    accentFill: '#99F6E4',
    inkFill: '#134E4A',
    borderStroke: '#5EEAD4',
  },
  purple: {
    coverFill: '#FAF5FF',
    spineFill: '#7E22CE',
    ribbonFill: '#9333EA',
    accentFill: '#E9D5FF',
    inkFill: '#581C87',
    borderStroke: '#D8B4FE',
  },
  gold: {
    coverFill: '#FEFCE8',
    spineFill: '#CA8A04',
    ribbonFill: '#EAB308',
    accentFill: '#FEF08A',
    inkFill: '#713F12',
    borderStroke: '#FDE047',
  },
  white: {
    coverFill: '#F8FAFC',
    spineFill: '#64748B',
    ribbonFill: '#94A3B8',
    accentFill: '#E2E8F0',
    inkFill: '#1E293B',
    borderStroke: '#CBD5E1',
  },
  lime: {
    coverFill: '#F7FEE7',
    spineFill: '#65A30D',
    ribbonFill: '#84CC16',
    accentFill: '#D9F99D',
    inkFill: '#365314',
    borderStroke: '#BEF264',
  },
  brown: {
    coverFill: '#FFFBEB',
    spineFill: '#92400E',
    ribbonFill: '#B45309',
    accentFill: '#FDE68A',
    inkFill: '#78350F',
    borderStroke: '#FCD34D',
  },
  grey: {
    coverFill: '#F1F5F9',
    spineFill: '#475569',
    ribbonFill: '#64748B',
    accentFill: '#CBD5E1',
    inkFill: '#1E293B',
    borderStroke: '#94A3B8',
  },
  'dark-blue': {
    coverFill: '#EFF6FF',
    spineFill: '#1D4ED8',
    ribbonFill: '#2563EB',
    accentFill: '#BFDBFE',
    inkFill: '#1E3A8A',
    borderStroke: '#93C5FD',
  },
  'dark-red': {
    coverFill: '#FEF2F2',
    spineFill: '#991B1B',
    ribbonFill: '#B91C1C',
    accentFill: '#FECACA',
    inkFill: '#7F1D1D',
    borderStroke: '#FCA5A5',
  },
};

export function countPassageWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function makePassage(
  input: Omit<ReadingPassage, 'wordCount'>,
): ReadingPassage {
  return {
    ...input,
    wordCount: countPassageWords(input.text),
  };
}

export const READING_PASSAGES: ReadingPassage[] = [
  makePassage({
    id: 'passage-green-1',
    title: 'Pip the Robin',
    bandId: 'green',
    text:
      'Pip was a small robin with a bright red chest. Every morning he sat on the wooden gate by the school garden. When the bell rang, the children walked past in neat lines. Pip hopped down to the soft green grass. He looked left and he looked right. Then he spotted a fat brown worm near the shed. Pip grabbed the worm in his beak and flew up to the apple tree. "Well done, Pip!" said Sam with a big grin.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'Where did Pip sit every morning?',
        sampleAnswer: 'He sat on the wooden gate by the school garden.',
      },
      {
        type: 'Inference',
        question: 'Why did Pip look left and right before hopping onto the grass?',
        sampleAnswer:
          'He was checking that it was safe and watching for people or dangers before finding food.',
      },
      {
        type: 'Vocabulary',
        question: 'What does the word "spotted" mean in this story?',
        sampleAnswer: 'It means Pip noticed or saw the worm.',
      },
    ],
  }),

  makePassage({
    id: 'passage-orange-1',
    title: 'The Rainy Breaktime Fort',
    bandId: 'orange',
    text:
      'Heavy raindrops tapped against the classroom window before break time. "No football on the pitch today," groaned Declan, looking at the puddles outside. Grace had a clever idea. She fetched two stacks of giant foam blocks and a box of picture books from the quiet corner. Together, they built a cosy reading fort beside the radiator. Soon, three more friends crawled inside with cushions. Declan opened a book about racing cars and began to read aloud. Outside, the wind rattled the playground gate, but inside the fort nobody minded the rain at all.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'What two things did Grace fetch from the quiet corner?',
        sampleAnswer: 'She fetched giant foam blocks and a box of picture books.',
      },
      {
        type: 'Inference',
        question: 'How did Declan’s mood change from the beginning to the end of the passage?',
        sampleAnswer:
          'He felt disappointed at first because he could not play football, then happy and absorbed once they built the reading fort.',
      },
      {
        type: 'Vocabulary',
        question: 'Why does the author use the word "groaned" instead of "said"?',
        sampleAnswer:
          'It shows that Declan sounded disappointed and fed up about the rain.',
      },
    ],
  }),

  makePassage({
    id: 'passage-turquoise-1',
    title: 'The Missing Brass Whistle',
    bandId: 'turquoise',
    text:
      'Coach Reilly patted every pocket of his tracksuit jacket, then checked the bottom of his kit bag. His favourite brass whistle had vanished just ten minutes before the P5 relay race. Erin noticed a silver magpie hopping boldly along the benches near the water bottles. Something shiny dangled from its beak! Erin waved her yellow bib and clapped her hands firmly. Startled by the sudden noise, the magpie fluttered up onto the goalpost and dropped the bright treasure straight onto the grass. Erin scooped up the whistle, brushed off the mud, and jogged proudly back to the starting line.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'Where did the magpie fly when Erin clapped her hands?',
        sampleAnswer: 'It fluttered up onto the goalpost.',
      },
      {
        type: 'Inference',
        question: 'Why do you think the magpie took the brass whistle in the first place?',
        sampleAnswer:
          'Magpies are attracted to bright, shiny objects, and the brass whistle gleamed on the bench.',
      },
      {
        type: 'Vocabulary',
        question: 'What does the word "startled" tell us about how the magpie reacted?',
        sampleAnswer: 'It means the magpie was suddenly surprised or frightened by the noise.',
      },
    ],
  }),

  makePassage({
    id: 'passage-purple-1',
    title: 'Lanterns by the Lough',
    bandId: 'purple',
    text:
      'As dusk settled over Lough Neagh, chilly ripples slapped gently against the wooden jetty. Maeve gripped her paper lantern tightly so the evening breeze would not snatch it away. All week, her class had glued coloured tissue onto willow frames for the autumn festival walk. Now, fifty glowing moons bobbed down the lakeside path in a winding golden chain. Ahead of her, a swan glided silently out from the dark reeds, its white feathers catching the warm orange light. Maeve paused beside her grandad and whispered, "It looks like the stars came down to visit the water."',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'What materials did Maeve’s class use to make their lanterns?',
        sampleAnswer: 'They glued coloured tissue paper onto willow frames.',
      },
      {
        type: 'Inference',
        question: 'How does Maeve feel as she watches the swan and the lanterns?',
        sampleAnswer:
          'She feels amazed and peaceful, shown by her pausing quietly and whispering to her grandad.',
      },
      {
        type: 'Vocabulary',
        question: 'Why does the passage describe the lanterns as "fifty glowing moons"?',
        sampleAnswer:
          'The round paper lanterns shone brightly in the dark like little moons moving along the path.',
      },
    ],
  }),

  makePassage({
    id: 'passage-gold-1',
    title: 'The Secret of the Orchard Map',
    bandId: 'gold',
    text:
      'Tucked inside the dusty cover of an old gardening journal, Ciaran discovered a folded square of cream paper. The ink had faded to pale brown, yet he could still trace three neat rows of apple trees and a tiny compass drawn in the corner. Beneath the largest trunk, someone had inked a crisp cross and the words: "Count seven paces east from the mossy stone." Ciaran hurried outside into the crisp Saturday air and found the granite boulder almost hidden beneath tangled ivy. Counting carefully, he knelt beside a patch of clover and uncovered a weathered tin box filled with glassy marbles and a postcard dated 1968.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'What did Ciaran find inside the weathered tin box?',
        sampleAnswer: 'He found glassy marbles and a postcard dated 1968.',
      },
      {
        type: 'Inference',
        question: 'Who might have buried the tin box in the orchard?',
        sampleAnswer:
          'A child or former owner of the house back in 1968 who wanted to hide a treasure or time capsule.',
      },
      {
        type: 'Vocabulary',
        question: 'What does the word "weathered" suggest about the tin box?',
        sampleAnswer:
          'It means the box looked worn, faded, or rusted from spending a long time outdoors in the ground.',
      },
    ],
  }),

  makePassage({
    id: 'passage-white-1',
    title: 'Bridge Builders of Room Nine',
    bandId: 'white',
    text:
      'With only twelve minutes left on the classroom timer, Team Three’s newspaper bridge sagged dangerously in the middle. Every group had received the exact same supplies: six sheets of broadsheet paper, one metre of masking tape, and a stack of metal washers to test strength. Rather than starting over, Niamh suggested rolling the spare pages into tight hollow cylinders and taping them into neat triangles underneath the deck. Slowly, Oisin placed the washers onto the centre span one by one. Five, ten, fifteen — the bridge barely creaked. When the twentieth washer settled safely without a wobble, the whole table erupted into quiet, victorious fist pumps.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'How many metal washers did Team Three’s rebuilt bridge hold safely?',
        sampleAnswer: 'It held twenty metal washers without wobbling.',
      },
      {
        type: 'Inference',
        question: 'Why did the team use "quiet" fist pumps instead of shouting loudly?',
        sampleAnswer:
          'They were in a classroom while other teams were still concentrating, or they did not want to shake the bridge.',
      },
      {
        type: 'Vocabulary',
        question: 'What does the word "sagged" mean when describing the first bridge?',
        sampleAnswer: 'It means the middle drooped or dipped downward under its own weight.',
      },
    ],
  }),

  makePassage({
    id: 'passage-lime-1',
    title: 'Night Watch on the Causeway Coast',
    bandId: 'lime',
    text:
      'Long after the last tour bus rumbled away from the cliffs, the basalt stepping stones grew quiet beneath a vast ceiling of indigo sky. From the shelter of the stone wall, Hannah aimed her dad’s binoculars towards the restless Atlantic swell. Every six seconds, the distant lighthouse on Rathlin Island swept a crisp blade of white light across the dark horizon, warning fishing trawlers clear of the submerged reefs. Although the sea spray stung her cheeks and the wind tugged relentlessly at her hood, Hannah refused to retreat to the car. She wanted to stay until the silver constellations emerged cleanly above the headland, mapping the same sky sailors had trusted for centuries.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'How often did the lighthouse on Rathlin Island flash across the horizon?',
        sampleAnswer: 'It swept a beam of light every six seconds.',
      },
      {
        type: 'Inference',
        question: 'What does Hannah’s refusal to return to the car tell us about her character?',
        sampleAnswer:
          'She is determined, curious, and patient — willing to put up with cold wind to see the stars.',
      },
      {
        type: 'Vocabulary',
        question: 'What does the phrase "submerged reefs" mean?',
        sampleAnswer: 'Ridges of rock hidden beneath the surface of the sea.',
      },
    ],
  }),

  makePassage({
    id: 'passage-grey-1',
    title: 'The Clockmaker’s Apprentice',
    bandId: 'grey',
    text:
      'Inside Master Brennan’s narrow workshop off the cobbled square, time never seemed to travel at a single pace. Dozens of pendulums swung in competing rhythms, filling the warm timber room with a steady chorus of metallic clicks and hesitant chimes. Twelve-year-old Cormac leaned over the workbench, holding a magnifying lens to a brass gear scarcely wider than a fingernail. One bent tooth was enough to halt the entire town hall clock, leaving market traders squinting uncertainly at the grey morning sky. Taking a slow, deliberate breath to steady his fingers, Cormac eased the miniature file across the metal ridge. When the tiny wheel finally slid back into alignment and caught the spring, a brisk, confident tick echoed through the rafters — small in volume, yet powerful enough to restart the whole town.',
    comprehensionQuestions: [
      {
        type: 'Literal',
        question: 'What fault had caused the town hall clock to stop working?',
        sampleAnswer: 'One bent tooth on a tiny brass gear had halted the mechanism.',
      },
      {
        type: 'Inference',
        question: 'Why did Cormac take a "slow, deliberate breath" before filing the brass gear?',
        sampleAnswer:
          'The repair was delicate and precise; one slip could damage the tiny gear further, so he needed calm concentration.',
      },
      {
        type: 'Vocabulary',
        question: 'What does the word "scarcely" mean in "scarcely wider than a fingernail"?',
        sampleAnswer: 'It means barely or hardly — emphasising how extraordinarily small the gear was.',
      },
    ],
  }),
];
