import {
  LiteracyStrandName,
  MonthlyCheckinResult,
  MonthlyCheckinSetKey,
  Pupil,
  YearGroup,
} from '../types/literacy';
import { BaselineTestQuestion } from './baselineTests';

export interface MonthlyCheckinSet {
  setId: string;
  setKey: MonthlyCheckinSetKey;
  setLabel: 'Set A' | 'Set B' | 'Set C';
  yearGroup: YearGroup;
  title: string;
  passageTitle: string;
  passage: string;
  questions: BaselineTestQuestion[];
}

export const MONTHLY_SET_KEYS: MonthlyCheckinSetKey[] = ['A', 'B', 'C'];

export const MONTHLY_CHECKIN_SETS: Record<
  YearGroup,
  Record<MonthlyCheckinSetKey, MonthlyCheckinSet>
> = {
  // =========================================================================
  // PRIMARY 4 — 3 ROTATING MONTHLY SETS (A, B, C)
  // =========================================================================
  P4: {
    A: {
      setId: 'P4-A',
      setKey: 'A',
      setLabel: 'Set A',
      yearGroup: 'P4',
      title: 'P4 Monthly Check-in · Set A',
      passageTitle: 'The Lost Wellie',
      passage:
        'Ben pulled on his red coat before stepping into the muddy garden. One of his yellow wellies was missing from the porch! He checked behind the flowerpots and under the wooden bench. Suddenly, he heard a playful bark near the shed. Patch the puppy trotted out carrying the missing boot proudly in his mouth. Ben laughed and swapped the soggy wellie for a rubber ball.',
      questions: [
        {
          id: 'mc-p4a-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'What colour were Ben’s wellies?',
          options: ['Red', 'Yellow', 'Blue', 'Green'],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage states that "One of his yellow wellies was missing from the porch!" (Red was his coat).',
        },
        {
          id: 'mc-p4a-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why did Ben give Patch a rubber ball at the end?',
          options: [
            'To persuade Patch to drop the wellie',
            'Because Patch was tired and wanted to sleep',
            'To throw the wellie over the garden fence',
            'Because the red coat was too small',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Ben "swapped the soggy wellie for a rubber ball", showing he traded a toy to get his boot back safely.',
        },
        {
          id: 'mc-p4a-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'Which word is closest in meaning to "soggy"?',
          options: ['Dry', 'Very wet', 'Brand new', 'Shiny'],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Soggy" means very wet and damp, like a boot carried through mud in a puppy’s mouth.',
        },
        {
          id: 'mc-p4a-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which word completes the sentence in the past tense?\nYesterday, our class ______ a tidy-up in the yard.',
          options: ['do', 'did', 'does', 'doing'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Yesterday" signals past tense; the irregular past tense of "do" is "did".',
        },
        {
          id: 'mc-p4a-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence has the correct punctuation?',
          options: [
            'Where did you put your reading book.',
            'Where did you put your reading book?',
            'where did you put your reading book?',
            'Where did you put your reading book,',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'A question starts with a capital letter and ends with a question mark (?).',
        },
        {
          id: 'mc-p4a-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word to complete the sentence:\nWe can ______ the sea from the top of the hill.',
          options: ['sea', 'see', 'saw', 'seed'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"See" is the verb meaning to look at with your eyes; "sea" is the ocean.',
        },
        {
          id: 'mc-p4a-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling of the word is correct?',
          options: ['frend', 'freind', 'friend', 'frind'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Friend" is a key high-frequency spelling with the silent "i" before "e".',
        },
      ],
    },
    B: {
      setId: 'P4-B',
      setKey: 'B',
      setLabel: 'Set B',
      yearGroup: 'P4',
      title: 'P4 Monthly Check-in · Set B',
      passageTitle: 'Pancake Tuesday',
      passage:
        'Mum heated the flat pan while Mia carefully measured milk and flour into a big bowl. Mia whisked the batter until there were no lumps left. When the first golden pancake hissed in the pan, Mum gave it a high flip. It landed neatly back in the middle! Mia cheered and sprinkled sweet lemon juice and a tiny pinch of sugar over the warm top.',
      questions: [
        {
          id: 'mc-p4b-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'What did Mia put on top of her warm pancake?',
          options: [
            'Jam and butter',
            'Lemon juice and sugar',
            'Honey and apples',
            'Chocolate and cream',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The final sentence states Mia "sprinkled sweet lemon juice and a tiny pinch of sugar over the warm top."',
        },
        {
          id: 'mc-p4b-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why did Mia cheer when Mum flipped the pancake?',
          options: [
            'Because it landed safely back in the pan without dropping',
            'Because it stuck to the kitchen ceiling',
            'Because she wanted to wash the big bowl',
            'Because the kitchen was too noisy',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Mia cheered right after the pancake "landed neatly back in the middle", showing she was delighted the tricky flip worked.',
        },
        {
          id: 'mc-p4b-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What does the word "whisked" mean in the story?',
          options: [
            'Poured slowly onto a plate',
            'Mixed quickly to make it smooth',
            'Put into the fridge to freeze',
            'Weighed on a kitchen scale',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Whisked" means beat or stirred briskly until all the lumps disappeared.',
        },
        {
          id: 'mc-p4b-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Choose the correct past-tense verb:\nLast Saturday, Sean ______ a bright kite at the beach.',
          options: ['fly', 'flied', 'flew', 'flying'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Fly" is an irregular verb; its past tense is "flew" (not "flied").',
        },
        {
          id: 'mc-p4b-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Where is the comma needed in this list?\nI packed an apple a pear and a banana.',
          options: [
            'After "packed"',
            'After "apple"',
            'After "and"',
            'After "banana"',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Commas separate items in a list before "and": "an apple, a pear and a banana."',
        },
        {
          id: 'mc-p4b-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe wind ______ the crisp autumn leaves across the lane.',
          options: ['blue', 'blew', 'bloom', 'blur'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Blew" is the past tense of "blow"; "blue" is the colour.',
        },
        {
          id: 'mc-p4b-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which word is spelled correctly?',
          options: ['becoz', 'becuase', 'because', 'beacuse'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Because" is an essential conjunction (Big Elephants Can Always Understand Small Elephants).',
        },
      ],
    },
    C: {
      setId: 'P4-C',
      setKey: 'C',
      setLabel: 'Set C',
      yearGroup: 'P4',
      title: 'P4 Monthly Check-in · Set C',
      passageTitle: 'The Hedgehog Under the Hedge',
      passage:
        'As dusk settled over the back lawn, Owen spotted a small prickly shape rustling under the holly hedge. He stood completely still so he would not startle it. The little hedgehog sniffed the damp grass and munched a snail. Owen whispered to his dad, who brought out a shallow dish of fresh water. Together they watched quietly until the shy visitor shuffled away.',
      questions: [
        {
          id: 'mc-p4c-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'What did Owen’s dad bring outside for the hedgehog?',
          options: [
            'A warm blanket',
            'A dish of fresh water',
            'A handful of nuts',
            'A bright torch',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage says Owen’s dad "brought out a shallow dish of fresh water."',
        },
        {
          id: 'mc-p4c-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why did Owen whisper to his dad instead of shouting?',
          options: [
            'He had a sore throat',
            'He did not want to frighten the hedgehog away',
            'His dad was fast asleep',
            'He could not remember the animal’s name',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Earlier Owen "stood completely still so he would not startle it", showing he stayed quiet to keep the shy hedgehog calm.',
        },
        {
          id: 'mc-p4c-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What does "dusk" mean?',
          options: [
            'Early morning before breakfast',
            'The dim light just after sunset',
            'The hottest time at midday',
            'A sudden summer rainstorm',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Dusk" is the darkening twilight just after sunset, when nocturnal animals like hedgehogs come out.',
        },
        {
          id: 'mc-p4c-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which sentence is written in the present tense?',
          options: [
            'The robin hopped onto the fence.',
            'The robin hops onto the fence.',
            'The robin will hop onto the fence.',
            'The robin jumped onto the fence.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Hops" describes an action happening now (present tense).',
        },
        {
          id: 'mc-p4c-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which word needs a capital letter in this sentence?\nOn friday we visit the town library.',
          options: ['visit', 'town', 'friday', 'library'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Days of the week ("Friday") are proper nouns and always start with a capital letter.',
        },
        {
          id: 'mc-p4c-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nPlease stand over ______ by the green door.',
          options: ['their', 'there', 'they’re', 'thier'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"There" refers to a place or position (remember: "here" is inside "there").',
        },
        {
          id: 'mc-p4c-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['peple', 'peeple', 'people', 'poeple'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"People" is spelled p-e-o-p-l-e, a key P4 high-frequency word.',
        },
      ],
    },
  },

  // =========================================================================
  // PRIMARY 5 — 3 ROTATING MONTHLY SETS (A, B, C)
  // =========================================================================
  P5: {
    A: {
      setId: 'P5-A',
      setKey: 'A',
      setLabel: 'Set A',
      yearGroup: 'P5',
      title: 'P5 Monthly Check-in · Set A',
      passageTitle: 'The School Allotment',
      passage:
        'Every Thursday afternoon, Primary 5 marches down to the school allotment with trowels and watering cans. Last spring, the raised beds were tangled with stubborn weeds, yet the pupils cleared every corner. Now rows of crisp lettuce and bright orange carrots push through the dark soil. When Mrs Hughes praised their patience, Cara grinned—she had never expected gardening to feel this rewarding.',
      questions: [
        {
          id: 'mc-p5a-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'Which two vegetables are now growing in the raised beds?',
          options: [
            'Peas and potatoes',
            'Lettuce and carrots',
            'Onions and beans',
            'Cabbages and turnips',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage states "rows of crisp lettuce and bright orange carrots push through the dark soil."',
        },
        {
          id: 'mc-p5a-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'How did Cara probably feel about gardening before they started?',
          options: [
            'She had always been an expert gardener',
            'She had not thought she would enjoy it so much',
            'She disliked eating carrots and lettuce',
            'She wished they stayed indoors every Thursday',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Cara "had never expected gardening to feel this rewarding", implying she was pleasantly surprised by how much she liked it.',
        },
        {
          id: 'mc-p5a-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'Why does the author call the weeds "stubborn"?',
          options: [
            'They were bright orange in colour',
            'They were difficult to pull out and clear away',
            'They only grew on Thursday afternoons',
            'They smelled like fresh lettuce',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Stubborn" means hard to shift or remove, showing the pupils had to work hard to clear the beds.',
        },
        {
          id: 'mc-p5a-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which sentence uses the past progressive tense?',
          options: [
            'The pupils watered the carrots.',
            'The pupils were watering the carrots.',
            'The pupils water the carrots.',
            'The pupils will water the carrots.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Past progressive combines "was/were" + "-ing" verb ("were watering") to show an ongoing past action.',
        },
        {
          id: 'mc-p5a-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses an apostrophe for possession correctly?',
          options: [
            'The teachers whistle blew loudly.',
            'The teacher’s whistle blew loudly.',
            'The teachers’s whistle blew loudly.',
            'The teacher’s’ whistle blew loudly.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'For a singular noun ("teacher"), add ’s to show the whistle belongs to the teacher.',
        },
        {
          id: 'mc-p5a-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nDid you ______ the choir practising in the assembly hall?',
          options: ['here', 'hear', 'hare', 'hair'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Hear" contains the word "ear" and relates to listening; "here" means in this place.',
        },
        {
          id: 'mc-p5a-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which word is spelled correctly?',
          options: ['diffrent', 'diferent', 'different', 'differant'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Different" keeps the middle "e" from "differ" + "-ent".',
        },
      ],
    },
    B: {
      setId: 'P5-B',
      setKey: 'B',
      setLabel: 'Set B',
      yearGroup: 'P5',
      title: 'P5 Monthly Check-in · Set B',
      passageTitle: 'Belfast Harbour Foghorn',
      passage:
        'Thick sea mist rolled across the lough, hiding the yellow cranes from view. From the promenade, Conor could barely see the water’s edge, yet a deep, steady foghorn echoed through the grey air. Every ten seconds it sounded again like a giant whale calling out. Ships out beyond the harbour relied on that booming signal to steer safely clear of the rocks.',
      questions: [
        {
          id: 'mc-p5b-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'How often did the foghorn sound?',
          options: [
            'Every two seconds',
            'Every ten seconds',
            'Once every minute',
            'Once an hour',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage explicitly says, "Every ten seconds it sounded again like a giant whale calling out."',
        },
        {
          id: 'mc-p5b-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why was the foghorn especially important on this day?',
          options: [
            'The thick mist made it hard for ships to see hazards',
            'The cranes were being painted bright yellow',
            'Conor wanted to count how many whales lived in the lough',
            'The harbour was closed for a holiday',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Because mist hid everything from view, sailors needed the booming sound to stay clear of rocks.',
        },
        {
          id: 'mc-p5b-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'Which word is closest in meaning to "relied on"?',
          options: [
            'Forgot about',
            'Depended on',
            'Complained about',
            'Painted over',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Relied on" means trusted and depended upon for safety.',
        },
        {
          id: 'mc-p5b-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Choose the correct verb to match the subject:\nThe yellow cranes ______ visible when the mist clears.',
          options: ['is', 'was', 'are', 'be'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Cranes" is plural and "clears" is present tense, so the matching plural verb is "are".',
        },
        {
          id: 'mc-p5b-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence punctuates the fronted adverbial correctly?',
          options: [
            'Without warning the foghorn boomed.',
            'Without warning, the foghorn boomed.',
            'Without, warning the foghorn boomed.',
            'Without warning the foghorn, boomed.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'A fronted adverbial ("Without warning") at the start of a sentence is followed by a comma.',
        },
        {
          id: 'mc-p5b-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe ferry sailed across the calm water in ______ weather.',
          options: ['fare', 'fair', 'fear', 'fire'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Fair" describes pleasant, clear weather; "fare" is the price of a ticket.',
        },
        {
          id: 'mc-p5b-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['beleive', 'beleeve', 'believe', 'belive'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Believe" follows "i before e" (notice "lie" inside "believe").',
        },
      ],
    },
    C: {
      setId: 'P5-C',
      setKey: 'C',
      setLabel: 'Set C',
      yearGroup: 'P5',
      title: 'P5 Monthly Check-in · Set C',
      passageTitle: 'The Cardboard Bridge',
      passage:
        'Mr Bell challenged every table to build a bridge using only newspaper, cardboard, and masking tape. At first, Aoibhinn’s group laid flat strips across two chairs, but the middle sagged under a single dictionary. Then Liam suggested folding the cardboard into tight triangles. To everyone’s amazement, their redesigned bridge held four heavy atlases without trembling.',
      questions: [
        {
          id: 'mc-p5c-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'How many heavy atlases did the redesigned bridge hold?',
          options: ['One', 'Two', 'Four', 'Six'],
          correctIndex: 2,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The final sentence states "their redesigned bridge held four heavy atlases without trembling."',
        },
        {
          id: 'mc-p5c-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'What lesson did the group learn from their first attempt?',
          options: [
            'Flat strips were not strong enough, so changing the shape made it sturdier',
            'Dictionaries are heavier than four atlases combined',
            'Masking tape should never be used on cardboard',
            'Working alone is faster than listening to teammates',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'After flat strips sagged under one book, folding cardboard into triangles made the bridge strong enough for four atlases.',
        },
        {
          id: 'mc-p5c-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What does "sagged" mean in this passage?',
          options: [
            'Shot upwards into the air',
            'Bent or drooped downwards in the middle',
            'Tore cleanly in half',
            'Turned a darker shade of brown',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Sagged" means sank or drooped downwards under weight.',
        },
        {
          id: 'mc-p5c-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Choose the correct past-tense form:\nEarlier today, our team ______ three strong triangles.',
          options: ['build', 'builded', 'built', 'building'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Build" is irregular; its past tense is "built".',
        },
        {
          id: 'mc-p5c-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses speech marks (inverted commas) correctly?',
          options: [
            '“Let’s fold the card,” said Liam.',
            '“Let’s fold the card, said Liam.”',
            'Let’s fold the card, “said Liam.”',
            '“Let’s fold the card” said, Liam.',
          ],
          correctIndex: 0,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Only the spoken words go inside speech marks, with the comma placed inside the closing inverted commas.',
        },
        {
          id: 'mc-p5c-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe children were proud of ______ sturdy bridge.',
          options: ['there', 'their', 'they’re', 'thier'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Their" shows possession (the bridge belonging to them).',
        },
        {
          id: 'mc-p5c-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['suprise', 'surprize', 'surprise', 'serprise'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Surprise" starts with "sur-" (don’t drop the first "r") and ends with "-ise".',
        },
      ],
    },
  },

  // =========================================================================
  // PRIMARY 6 — 3 ROTATING MONTHLY SETS (A, B, C)
  // =========================================================================
  P6: {
    A: {
      setId: 'P6-A',
      setKey: 'A',
      setLabel: 'Set A',
      yearGroup: 'P6',
      title: 'P6 Monthly Check-in · Set A',
      passageTitle: 'The Watchmaker’s Window',
      passage:
        'Every morning on her walk to school, Ciara paused outside Mr Brennan’s narrow shopfront. Behind the gleaming glass sat dozens of brass pocket watches, each ticking at its own crisp rhythm. Although the shop looked modest from the pavement, people travelled from across the county because Mr Brennan could revive heirlooms everyone else had given up on. Watching him adjust a microscopic gear with tweezers, Ciara admired his remarkable concentration.',
      questions: [
        {
          id: 'mc-p6a-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'What tool was Mr Brennan using to adjust the tiny gear?',
          options: [
            'A magnifying glass',
            'Tweezers',
            'A small hammer',
            'A brass key',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The final sentence mentions watching him "adjust a microscopic gear with tweezers."',
        },
        {
          id: 'mc-p6a-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why did customers travel from across the county to visit such a modest shop?',
          options: [
            'Because his watches were cheaper than supermarket clocks',
            'Because he had rare skill in repairing watches others could not fix',
            'Because the shop was right beside Ciara’s school gate',
            'Because he gave away free brass pocket watches',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'He could "revive heirlooms everyone else had given up on", showing his exceptional reputation and craftsmanship.',
        },
        {
          id: 'mc-p6a-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'In this passage, what does "revive" mean?',
          options: [
            'Sell at an auction',
            'Restore to working order',
            'Hide inside a drawer',
            'Polish with silver cloth',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Revive" here means bring broken old watches back to life so they work again.',
        },
        {
          id: 'mc-p6a-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which sentence is written in the present perfect tense?',
          options: [
            'Mr Brennan repaired the antique clock yesterday.',
            'Mr Brennan has repaired the antique clock.',
            'Mr Brennan is repairing the antique clock.',
            'Mr Brennan will repair the antique clock.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Present perfect uses "has/have" + past participle ("has repaired") to link a completed action to the present.',
        },
        {
          id: 'mc-p6a-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses brackets for parenthesis correctly?',
          options: [
            'The watch (a gift from my grandad still) keeps perfect time.',
            'The watch (a gift from my grandad) still keeps perfect time.',
            'The watch a gift (from my grandad) still keeps perfect time.',
            '(The watch a gift from my grandad) still keeps perfect time.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Parenthesis brackets enclose the extra information ("a gift from my grandad") so the main sentence still makes complete sense if removed.',
        },
        {
          id: 'mc-p6a-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe jeweller gave us helpful ______ on caring for silver.',
          options: ['advise', 'advice', 'advised', 'advising'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Advice" (with a "c") is the noun; "advise" (with an "s") is the verb.',
        },
        {
          id: 'mc-p6a-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['seperate', 'seperete', 'separate', 'saparate'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Separate" is spelled s-e-p-a-r-a-t-e (remember: there is "a rat" in "separate").',
        },
      ],
    },
    B: {
      setId: 'P6-B',
      setKey: 'B',
      setLabel: 'Set B',
      yearGroup: 'P6',
      title: 'P6 Monthly Check-in · Set B',
      passageTitle: 'Tide Pool Explorers',
      passage:
        'At low tide along the Antrim coast, shallow rock pools glitter like scattered mirrors. Kneeling beside a granite ledge, Ruairi spotted a crimson sea anemone curled tightly like a closed bud. Moments later, a tiny translucent prawn darted beneath a frond of bladderwrack. When his younger sister reached eagerly towards the water, Ruairi gently reminded her that looking without touching keeps the fragile habitat undisturbed.',
      questions: [
        {
          id: 'mc-p6b-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'Where did the tiny prawn hide?',
          options: [
            'Inside a white shell',
            'Beneath a frond of bladderwrack',
            'Underneath Ruairi’s boot',
            'Behind a piece of driftwood',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage states the prawn "darted beneath a frond of bladderwrack."',
        },
        {
          id: 'mc-p6b-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'What does Ruairi’s reminder to his sister tell us about his character?',
          options: [
            'He is impatient and dislikes sharing the rock pool',
            'He is thoughtful and cares about protecting wildlife',
            'He is afraid of getting his coat damp',
            'He does not recognise what a sea anemone looks like',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'He spoke "gently" and wanted to keep the "fragile habitat undisturbed", showing care for both his sister and nature.',
        },
        {
          id: 'mc-p6b-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What does "translucent" tell you about the prawn?',
          options: [
            'It was bright purple with stripes',
            'Light could partly pass through its body so it looked almost see-through',
            'It was larger than a crab',
            'It made a loud clicking sound',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Translucent" means semi-transparent, allowing light to pass through.',
        },
        {
          id: 'mc-p6b-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Choose the sentence with consistent past tense throughout:',
          options: [
            'Ruairi knelt on the rock and spots a crab.',
            'Ruairi kneels on the rock and spotted a crab.',
            'Ruairi knelt on the rock and spotted a crab.',
            'Ruairi kneeling on the rock and spotted a crab.',
          ],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Both verbs ("knelt" and "spotted") stay consistently in the simple past tense.',
        },
        {
          id: 'mc-p6b-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses a possessive apostrophe for a plural noun correctly?',
          options: [
            'The explorer’s backpacks were lined up by the bus.',
            'The explorers’ backpacks were lined up by the bus.',
            'The explorers backpack’s were lined up by the bus.',
            'The explorerss’ backpacks were lined up by the bus.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'When a plural noun already ends in "s" ("explorers"), place the apostrophe after the "s" ("explorers’").',
        },
        {
          id: 'mc-p6b-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe waves crashed loudly against the rocky ______.',
          options: ['sure', 'shore', 'chore', 'shoar'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Shore" is the land along the edge of the sea; "sure" means certain.',
        },
        {
          id: 'mc-p6b-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['enviroment', 'environmant', 'environment', 'envirnment'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Environment" includes the silent "n" before the "m" (envir-on-ment).',
        },
      ],
    },
    C: {
      setId: 'P6-C',
      setKey: 'C',
      setLabel: 'Set C',
      yearGroup: 'P6',
      title: 'P6 Monthly Check-in · Set C',
      passageTitle: 'The Midnight Comet',
      passage:
        'Wrapped in two woolly jumpers, Fionn stepped onto the frosty patio with his grandfather’s binoculars. The village streetlights had dimmed, revealing a velvet sky scattered with silver pinpricks. After ten chilly minutes of scanning above the oak trees, Fionn caught his breath. A pale streak of light hung motionless against the constellations, trailing a faint, ghostly tail that would not return for seventy years.',
      questions: [
        {
          id: 'mc-p6c-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'How long would it be before the comet returned?',
          options: [
            'Ten years',
            'Seventy years',
            'Two months',
            'Every single night',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The last line states it "would not return for seventy years."',
        },
        {
          id: 'mc-p6c-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why did Fionn catch his breath when he saw the streak of light?',
          options: [
            'He had been running around the patio',
            'He was amazed and thrilled to witness such a rare sight',
            'He had accidentally dropped the binoculars',
            'He was worried the oak trees might fall over',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Catching one’s breath is a classic "show, don’t tell" clue for sudden awe and excitement.',
        },
        {
          id: 'mc-p6c-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What are the "silver pinpricks" in the velvet sky?',
          options: [
            'Drops of freezing rain',
            'Distant shining stars',
            'Leaves falling from the oak tree',
            'Dim village streetlights',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The metaphor compares tiny bright stars against a dark "velvet" sky to silver pinpricks.',
        },
        {
          id: 'mc-p6c-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Identify the modal verb in this sentence:\nWe might spot the bright comet if the clouds clear.',
          options: ['spot', 'bright', 'might', 'clear'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Might" is a modal verb expressing possibility (alongside could, should, would, must, will).',
        },
        {
          id: 'mc-p6c-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence punctuates the relative clause correctly?',
          options: [
            'Fionn, who loved astronomy stayed awake until midnight.',
            'Fionn, who loved astronomy, stayed awake until midnight.',
            'Fionn who loved astronomy, stayed awake until midnight.',
            'Fionn who, loved astronomy, stayed awake until midnight.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'An embedded non-defining relative clause ("who loved astronomy") needs a pair of commas around it.',
        },
        {
          id: 'mc-p6c-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe cold air felt much colder ______ we expected.',
          options: ['then', 'than', 'that', 'their'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Than" is used for comparisons ("colder than"); "then" refers to time or order.',
        },
        {
          id: 'mc-p6c-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['definatly', 'definately', 'definitely', 'definetly'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Definitely" comes from the root word "finite" (de-finite-ly).',
        },
      ],
    },
  },

  // =========================================================================
  // PRIMARY 7 — 3 ROTATING MONTHLY SETS (A, B, C)
  // =========================================================================
  P7: {
    A: {
      setId: 'P7-A',
      setKey: 'A',
      setLabel: 'Set A',
      yearGroup: 'P7',
      title: 'P7 Monthly Check-in · Set A',
      passageTitle: 'The Canal Lock-Keeper’s Ledger',
      passage:
        'During a local history project, Eimear uncovered a weathered leather ledger from 1894 inside the heritage centre. Its faded ink entries recorded barges laden with flax, timber, and coal gliding along the Lagan Navigation. Beside one winter entry, the lock-keeper had scribbled a hurried margin note describing an icebreaker clearing the frozen channel before dawn. Reading those neat columns, Eimear realised history was built from ordinary people’s relentless daily work.',
      questions: [
        {
          id: 'mc-p7a-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'Which three cargoes were recorded in the 1894 ledger?',
          options: [
            'Wool, bricks, and salt',
            'Flax, timber, and coal',
            'Grain, stone, and turf',
            'Linen, iron, and slate',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage explicitly lists "barges laden with flax, timber, and coal."',
        },
        {
          id: 'mc-p7a-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why had the lock-keeper’s winter margin note been written in a hurry?',
          options: [
            'Because clearing a frozen canal before dawn was urgent, demanding work',
            'Because he did not know how to spell the names of the barges',
            'Because the heritage centre was closing for the evening',
            'Because he wanted to hide the ledger from visitors',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'An icebreaker working before dawn indicates harsh winter pressure to keep canal trade moving, leaving little time for neat handwriting.',
        },
        {
          id: 'mc-p7a-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'Which word is closest in meaning to "relentless"?',
          options: [
            'Occasional and relaxed',
            'Continuous and unceasing',
            'Careless and rushed',
            'Secret and mysterious',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Relentless" means persistent, steady, and continuing without letting up.',
        },
        {
          id: 'mc-p7a-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which sentence is written in the passive voice?',
          options: [
            'Eimear discovered a leather ledger.',
            'A leather ledger was discovered by Eimear.',
            'Eimear carefully read the faded ledger.',
            'Eimear is studying local canal history.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'In the passive voice, the object ("A leather ledger") becomes the subject receiving the action ("was discovered by Eimear").',
        },
        {
          id: 'mc-p7a-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses a semicolon correctly to join two closely related main clauses?',
          options: [
            'The canal froze overnight; an icebreaker cleared it before dawn.',
            'The canal froze overnight; and an icebreaker cleared it before dawn.',
            'Because the canal froze overnight; an icebreaker cleared it.',
            'The canal froze; overnight an icebreaker cleared it.',
          ],
          correctIndex: 0,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'A semicolon replaces a coordinating conjunction between two complete, closely related independent clauses.',
        },
        {
          id: 'mc-p7a-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe school ______ welcomed visitors to the history exhibition.',
          options: ['principle', 'principal', 'principel', 'princable'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Principal" (ending in "-pal") is the head of a school; "principle" is a rule or belief.',
        },
        {
          id: 'mc-p7a-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['neccessary', 'necesary', 'necessary', 'neccesary'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Necessary" has one collar (c) and two sleeves (ss): n-e-c-e-s-s-a-r-y.',
        },
      ],
    },
    B: {
      setId: 'P7-B',
      setKey: 'B',
      setLabel: 'Set B',
      yearGroup: 'P7',
      title: 'P7 Monthly Check-in · Set B',
      passageTitle: 'Rewiring the Weather Station',
      passage:
        'After gale-force gusts snapped the wind-vane cable on the school roof, the Eco Committee feared a whole term of rainfall and wind data would be lost. Instead of abandoning the project, Cormac traced the circuit diagram and spotted a loose terminal inside the sensor box. Once Mr McGuckin secured the mast, the dashboard flickered back to life, streaming live gusts onto the corridor screen once more.',
      questions: [
        {
          id: 'mc-p7b-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'What problem did Cormac spot when he checked the circuit diagram?',
          options: [
            'A flat battery in the corridor screen',
            'A loose terminal inside the sensor box',
            'A cracked rainfall gauge on the roof',
            'A missing power plug in the classroom',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage states "Cormac traced the circuit diagram and spotted a loose terminal inside the sensor box."',
        },
        {
          id: 'mc-p7b-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'Why did Mr McGuckin secure the mast rather than Cormac doing it himself?',
          options: [
            'Because the mast was on the school roof, so an adult handled the height safely',
            'Because Cormac had forgotten how to read the diagram',
            'Because the Eco Committee had already disbanded',
            'Because the corridor screen was broken beyond repair',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The wind-vane was on the school roof; having a teacher secure the rooftop mast reflects safe adult supervision.',
        },
        {
          id: 'mc-p7b-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What does "abandoning" mean in the second sentence?',
          options: [
            'Giving up on and leaving unfinished',
            'Advertising to other schools',
            'Winning a prize for',
            'Measuring more accurately',
          ],
          correctIndex: 0,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Abandoning the project" means quitting and leaving it incomplete.',
        },
        {
          id: 'mc-p7b-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which sentence uses the past perfect tense?',
          options: [
            'The gale snapped the rooftop cable.',
            'The gale had snapped the cable before morning assembly.',
            'The gale was snapping branches across the pitch.',
            'The gale has snapped the cable today.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Past perfect uses "had" + past participle ("had snapped") to show an event completed earlier than another past moment.',
        },
        {
          id: 'mc-p7b-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses a colon correctly to introduce a list?',
          options: [
            'The station records three readings: wind speed, rainfall, and temperature.',
            'The station records: wind speed, rainfall, and temperature.',
            'The station: records three readings, wind speed, rainfall, and temperature.',
            'The station records three: readings, wind speed, rainfall, and temperature.',
          ],
          correctIndex: 0,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'A colon introducing a list should follow a complete independent clause ("The station records three readings:").',
        },
        {
          id: 'mc-p7b-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nHeavy overnight rain did not ______ our outdoor science survey.',
          options: ['effect', 'affect', 'affection', 'effective'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Affect" is the verb meaning to influence or change; "effect" is usually the noun meaning the result.',
        },
        {
          id: 'mc-p7b-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['acommodate', 'accomodate', 'accommodate', 'acomodate'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Accommodate" has two c’s and two m’s (big enough to hold two couples!).',
        },
      ],
    },
    C: {
      setId: 'P7-C',
      setKey: 'C',
      setLabel: 'Set C',
      yearGroup: 'P7',
      title: 'P7 Monthly Check-in · Set C',
      passageTitle: 'The Debate Final',
      passage:
        'Stepping up to the lectern, Niamh felt her cue cards quiver slightly between her fingers. Across the library, the opposing speakers waited with crisp notes ready to challenge every point. Taking one measured breath, Niamh opened with a striking statistic about plastic packaging in school lunches. Within seconds, the judges leaned forward—her steady tone had transformed nervous energy into quiet authority.',
      questions: [
        {
          id: 'mc-p7c-r1',
          part: 'reading',
          skill: 'Literal',
          prompt: 'How did Niamh open her debate speech?',
          options: [
            'With a funny story about the library',
            'With a striking statistic about plastic packaging in school lunches',
            'By asking the opposing speakers a question',
            'By thanking the judges for their time',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'The passage states she "opened with a striking statistic about plastic packaging in school lunches."',
        },
        {
          id: 'mc-p7c-r2',
          part: 'reading',
          skill: 'Inference',
          prompt: 'How do we know the judges were impressed by Niamh’s opening?',
          options: [
            'They immediately stood up and clapped',
            'They leaned forward to listen closely as her tone showed quiet authority',
            'They wrote down her statistic on her cue cards',
            'They asked the opposing team to leave the room',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            'Leaning forward shows strong engagement and interest in what Niamh was saying.',
        },
        {
          id: 'mc-p7c-r3',
          part: 'reading',
          skill: 'Vocabulary',
          prompt: 'What does "measured" mean in "one measured breath"?',
          options: [
            'Timed with a stopwatch',
            'Calm, slow, and controlled',
            'Loud and breathless',
            'Short and interrupted',
          ],
          correctIndex: 1,
          strand: 'Reading (Comprehension & Inference)',
          teacherExplanation:
            '"Measured" here means deliberate, calm, and well-controlled.',
        },
        {
          id: 'mc-p7c-g1',
          part: 'gps',
          gpsTopic: 'Tense',
          prompt: 'Which sentence uses the subjunctive form correctly?',
          options: [
            'If I was the judge, I would award full marks.',
            'If I were the judge, I would award full marks.',
            'If I am the judge, I would award full marks.',
            'If I be the judge, I would award full marks.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Formal hypothetical conditionals use the subjunctive "were" ("If I were...").',
        },
        {
          id: 'mc-p7c-g2',
          part: 'gps',
          gpsTopic: 'Punctuation',
          prompt: 'Which sentence uses a hyphen correctly to avoid ambiguity?',
          options: [
            'The well known author visited our library.',
            'The well-known author visited our library.',
            'The well known-author visited our library.',
            'The well-known-author visited our library.',
          ],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'Compound adjectives placed before a noun ("well-known author") are joined with a hyphen.',
        },
        {
          id: 'mc-p7c-g3',
          part: 'gps',
          gpsTopic: 'Homophones',
          prompt: 'Choose the right word:\nThe debate team must ______ their closing argument before Friday.',
          options: ['practice', 'practise', 'practis', 'practiced'],
          correctIndex: 1,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            'In UK/NI English, "practise" (with an "s") is the verb ("must practise"), while "practice" (with a "c") is the noun.',
        },
        {
          id: 'mc-p7c-g4',
          part: 'gps',
          gpsTopic: 'Spelling',
          prompt: 'Which spelling is correct?',
          options: ['occurence', 'ocurrence', 'occurrence', 'occurrance'],
          correctIndex: 2,
          strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
          teacherExplanation:
            '"Occurrence" doubles both the "c" and the "r" and ends with "-ence".',
        },
      ],
    },
  },
};

export function getMonthlyCheckinSet(
  yearGroup: YearGroup,
  setKey: MonthlyCheckinSetKey,
): MonthlyCheckinSet {
  return MONTHLY_CHECKIN_SETS[yearGroup][setKey];
}

/**
 * Pick the next rotating set (A -> B -> C) that the pupil hasn't completed yet
 * for this year group (or cycle cleanly after their latest completed set).
 */
export function getNextRecommendedSetKey(
  pupil: Pupil | null,
  yearGroup: YearGroup,
): MonthlyCheckinSetKey {
  const history = pupil?.monthlyCheckins ?? [];
  const sameYearHistory = history.filter((item) => item.yearGroup === yearGroup);
  const completedKeys = new Set(sameYearHistory.map((item) => item.setKey));

  for (const key of MONTHLY_SET_KEYS) {
    if (!completedKeys.has(key)) {
      return key;
    }
  }

  // All 3 sets completed at least once — rotate cleanly after the most recent set
  const latest = sameYearHistory[sameYearHistory.length - 1] ?? history[history.length - 1];
  if (!latest) return 'A';
  const idx = MONTHLY_SET_KEYS.indexOf(latest.setKey);
  return MONTHLY_SET_KEYS[(idx + 1) % MONTHLY_SET_KEYS.length];
}

export function getDefaultMonthLabel(now: Date = new Date()): string {
  try {
    return now.toLocaleDateString('en-GB', {
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return 'January 2027';
  }
}

export function getUpcomingMonthSuggestions(now: Date = new Date()): string[] {
  const labels: string[] = [];
  for (let offset = -1; offset <= 3; offset += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    labels.push(getDefaultMonthLabel(d));
  }
  return Array.from(new Set(labels));
}

export function scoreMonthlyCheckin(
  set: MonthlyCheckinSet,
  answers: Record<string, number>,
  monthLabel: string,
): MonthlyCheckinResult {
  const readingQuestions = set.questions.filter((q) => q.part === 'reading');
  const gpsQuestions = set.questions.filter((q) => q.part === 'gps');

  const readingScore = readingQuestions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const gpsScore = gpsQuestions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );

  const readingTotal = readingQuestions.length;
  const gpsTotal = gpsQuestions.length;
  const totalScore = readingScore + gpsScore;
  const totalQuestions = set.questions.length;
  const totalPercent =
    totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

  const readingPct =
    readingTotal > 0 ? Math.round((readingScore / readingTotal) * 100) : 100;
  const gpsPct =
    gpsTotal > 0 ? Math.round((gpsScore / gpsTotal) * 100) : 100;

  const flaggedStrands: LiteracyStrandName[] = [];
  if (readingPct < 70) {
    flaggedStrands.push('Reading: Comprehension & Inference');
  }
  if (gpsPct < 70) {
    flaggedStrands.push('Writing: Grammar, Punctuation & Spelling');
  }

  return {
    id: `mc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: new Date().toISOString().slice(0, 10),
    monthLabel: monthLabel.trim() || getDefaultMonthLabel(),
    yearGroup: set.yearGroup,
    setId: set.setId,
    setKey: set.setKey,
    readingScore,
    readingTotal,
    gpsScore,
    gpsTotal,
    totalScore,
    totalQuestions,
    totalPercent,
    flaggedStrands,
  };
}
