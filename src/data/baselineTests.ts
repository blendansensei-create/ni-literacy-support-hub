import {
  BaselineLevel,
  InAppBaselineResult,
  LiteracyStrandName,
  QuickCheckSuggestedTier,
} from '../types/literacy';

export type BaselineQuestionStrand =
  | 'Reading (Comprehension & Inference)'
  | 'Writing (Grammar, Punctuation & Spelling / GPS)';

export type ReadingSkillTag = 'Literal' | 'Inference' | 'Vocabulary';

export type GpsTopicTag =
  | 'Tense'
  | 'Punctuation'
  | 'Homophones'
  | 'Prefixes & Suffixes'
  | 'Spelling';

export interface BaselineTestQuestion {
  id: string;
  part: 'reading' | 'gps';
  skill?: ReadingSkillTag;
  gpsTopic?: GpsTopicTag;
  /** Optional 1–2 sentence mini-passage shown per question (used in Foundation level). */
  miniPassage?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  strand: BaselineQuestionStrand;
  teacherExplanation: string;
}

export interface BaselineYearTest {
  yearGroup: BaselineLevel;
  levelLabel: string;
  title: string;
  passageTitle: string;
  passage: string;
  usesMiniPassages?: boolean;
  questions: BaselineTestQuestion[];
}

export const BASELINE_LEVELS: Array<{
  id: BaselineLevel;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'Foundation',
    shortLabel: 'Foundation (Easier Start)',
    description: 'Short 1–2 sentence mini-passages & high-frequency words',
  },
  { id: 'P4', shortLabel: 'P4', description: 'Everyday P4 story & core GPS' },
  { id: 'P5', shortLabel: 'P5', description: 'P5 comprehension & GPS' },
  { id: 'P6', shortLabel: 'P6', description: 'P6 inference & GPS' },
  { id: 'P7', shortLabel: 'P7', description: 'P7 stretch comprehension & GPS' },
];

export const BASELINE_TESTS: Record<BaselineLevel, BaselineYearTest> = {
  // =========================================================================
  // FOUNDATION (EASIER START) BASELINE QUICK-CHECK
  // Designed for struggling readers working below year level:
  // short sentences, high-frequency words, 1–2 sentence mini-passages per Q
  // =========================================================================
  Foundation: {
    yearGroup: 'Foundation',
    levelLabel: 'Foundation (Easier Start)',
    title: 'Foundation (Easier Start) Literacy Quick-Check',
    passageTitle: 'Short Reading Mini-Stories',
    passage:
      'Read each short 1–2 sentence mini-story carefully, or tap Read Aloud to listen.',
    usesMiniPassages: true,
    questions: [
      // Part 1: Reading Comprehension (5 short 2–3 sentence mini-stories)
      {
        id: 'fdn-r1',
        part: 'reading',
        skill: 'Literal',
        miniPassage:
          'Sam has a big brown dog called Max. They went to the park after lunch. Max ran fast to catch a red ball.',
        prompt: 'What colour was the ball?',
        options: ['Brown', 'Red', 'Blue', 'Green'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Direct literal retrieval: Max ran to catch a "red ball" (Max is brown).',
      },
      {
        id: 'fdn-r2',
        part: 'reading',
        skill: 'Literal',
        miniPassage:
          'Lily came home from school in the rain. She put her blue hat on the bed. Then she went to the kitchen for some milk.',
        prompt: 'Where did Lily put her hat?',
        options: ['In the kitchen', 'On the bed', 'At school', 'On the floor'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Direct literal retrieval: "She put her blue hat on the bed."',
      },
      {
        id: 'fdn-r3',
        part: 'reading',
        skill: 'Inference',
        miniPassage:
          'It was Mia’s birthday morning. When she opened her big box, she saw a new bike. Mia smiled widely and jumped up and down.',
        prompt: 'How did Mia feel?',
        options: ['Sad', 'Sleepy', 'Very happy', 'Cross'],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Simple feeling inference using concrete clues: "smiled widely" and "jumped up and down" show she felt very happy.',
      },
      {
        id: 'fdn-r4',
        part: 'reading',
        skill: 'Inference',
        miniPassage:
          'The dark sky lit up with a bright flash. A loud bang of thunder shook the window. Tom hid behind the sofa with his hands over his ears.',
        prompt: 'How did Tom feel?',
        options: ['Scared', 'Hungry', 'Glad', 'Bored'],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Simple feeling inference: hiding behind the sofa and covering his ears after loud thunder shows Tom felt scared.',
      },
      {
        id: 'fdn-r5',
        part: 'reading',
        skill: 'Vocabulary',
        miniPassage:
          'Ben saw a tiny puppy at the farm. It was no bigger than his shoe. It could fit right inside Dad’s coat pocket.',
        prompt: 'What does "tiny" mean?',
        options: ['Very big', 'Very small', 'Very loud', 'Very fast'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Everyday vocabulary in context: fitting inside a coat pocket shows "tiny" means very small.',
      },

      // Part 2: Foundational GPS (8 accessible questions)
      {
        id: 'fdn-g1',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence starts with a capital letter and ends with a full stop?',
        options: [
          'the cat sat on the mat',
          'The cat sat on the mat.',
          'the Cat sat on the mat.',
          'The cat sat on the mat',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Sentence boundaries: a telling sentence begins with a capital letter ("The") and ends with a full stop (.).',
      },
      {
        id: 'fdn-g2',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which mark goes at the end of this question?\nCan we go out to play___',
        options: ['.', '?', ',', '!'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Asking sentences ("Can we...") end with a question mark (?).',
      },
      {
        id: 'fdn-g3',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Pick the word that shows it happened yesterday:\nYesterday, Jack ___ at the park.',
        options: ['play', 'played', 'plays', 'playing'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Regular past tense adds "-ed" ("played") for something that happened yesterday.',
      },
      {
        id: 'fdn-g4',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Pick the right number word:\nI have ___ red pencils in my tray.',
        options: ['to', 'two', 'too', 'toe'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          '"Two" is the number 2; "to" and "too" have different jobs.',
      },
      {
        id: 'fdn-g5',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Which word means more than one dog?',
        options: ['dog', 'dogs', 'doged', 'doging'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Adding the suffix "-s" makes regular nouns plural ("dogs").',
      },
      {
        id: 'fdn-g6',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which word is spelled the right way?',
        options: ['sed', 'said', 'siad', 'sayd'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Core First 100 tricky word: "said" (s-a-i-d).',
      },
      {
        id: 'fdn-g7',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Pick the right spelling:\n___ went to the shop with Mum.',
        options: ['Thay', 'They', 'Thei', 'Tey'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Core First 100 high-frequency word: "They" (t-h-e-y).',
      },
      {
        id: 'fdn-g8',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Which word means NOT well?',
        options: ['unwell', 'rewell', 'wellest', 'welled'],
        correctIndex: 0,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Adding "un-" to the start of "well" makes the opposite: "unwell".',
      },
    ],
  },

  // =========================================================================
  // PRIMARY 4 BASELINE QUICK-CHECK
  // Clear, familiar, everyday P4 vocabulary & concrete physical clues.
  // No inference question relies on knowing an obscure/literary verb.
  // =========================================================================
  P4: {
    yearGroup: 'P4',
    levelLabel: 'P4',
    title: 'Primary 4 Literacy Baseline Quick-Check',
    passageTitle: 'The Lost Lunchbox',
    passage: [
      'On Tuesday morning, Finn walked quickly through the school gate with his green bag on his back. When the bell rang for break, he looked inside his bag for his red lunchbox, but it was gone!',
      'Finn looked sad and checked under his coat peg in the hallway. Nothing was there.',
      'Just then, Mrs Brady came past holding a bright red box with a football sticker on the lid. "Did someone drop this by the bike shed?" she asked.',
      'Finn smiled brightly and jumped up and down. "That is mine!" he said. He saw the zip on his bag was wide open, so he promised to always shut it before walking to school.',
    ].join('\n\n'),
    questions: [
      // Part 1: Reading Comprehension (5 questions)
      {
        id: 'p4-r1',
        part: 'reading',
        skill: 'Literal',
        prompt: 'What colour was Finn’s lunchbox?',
        options: ['Green', 'Red', 'Blue', 'Yellow'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: the story says Finn looked for his "red lunchbox" (his bag was green).',
      },
      {
        id: 'p4-r2',
        part: 'reading',
        skill: 'Literal',
        prompt: 'Where did Mrs Brady find the lunchbox?',
        options: [
          'Under his coat peg',
          'In the classroom',
          'By the bike shed',
          'On the football pitch',
        ],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: Mrs Brady asks, "Did someone drop this by the bike shed?"',
      },
      {
        id: 'p4-r3',
        part: 'reading',
        skill: 'Inference',
        prompt: 'How did Finn feel when Mrs Brady held up the red box?',
        options: [
          'Cross and tired',
          'Happy and glad',
          'Shy and quiet',
          'Bored and sleepy',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Accessible inference from concrete clues: Finn "smiled brightly and jumped up and down", showing he felt happy and glad.',
      },
      {
        id: 'p4-r4',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'In the story, Finn "checked under his coat peg". What does "checked" mean?',
        options: [
          'Looked carefully to see if it was there',
          'Painted it a new colour',
          'Sat down to eat his lunch',
          'Ran outside to play football',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Everyday P4 vocabulary: "checked" means looked carefully to find out if his lunchbox was under the peg.',
      },
      {
        id: 'p4-r5',
        part: 'reading',
        skill: 'Inference',
        prompt: 'Why did the lunchbox fall out of Finn’s bag?',
        options: [
          'The zip on his bag was left open',
          'The lunchbox was too big for his coat peg',
          'Mrs Brady hid it by the shed',
          'He left it at home on the table',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Concrete cause-and-effect inference: Finn saw "the zip on his bag was wide open" and promised to always shut it.',
      },

      // Part 2: GPS (8 questions)
      {
        id: 'p4-g1',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Pick the right past-tense word:\nYesterday, we ___ to the park after school.',
        options: ['walk', 'walked', 'walking', 'walks'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Regular past tense: "Yesterday" tells us to use "walked".',
      },
      {
        id: 'p4-g2',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence has the right punctuation at the end?',
        options: [
          'Where did you put your reading book.',
          'Where did you put your reading book!',
          'Where did you put your reading book?',
          'Where did you put your reading book,',
        ],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Question punctuation: sentences starting with "Where" that ask something end with a question mark (?).',
      },
      {
        id: 'p4-g3',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Pick the right word to finish the sentence:\nI can ___ the birds singing outside.',
        options: ['here', 'hear', 'hair', 'hare'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Homophones: "hear" (has "ear" inside it) is about listening; "here" is a place.',
      },
      {
        id: 'p4-g4',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Which word means NOT happy?',
        options: ['rehappy', 'unhappy', 'dishappy', 'prehappy'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Prefix "un-" changes "happy" to its opposite: "unhappy".',
      },
      {
        id: 'p4-g5',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which word is spelled correctly?',
        options: ['becos', 'becuase', 'because', 'becauze'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Key P4 high-frequency spelling: "because".',
      },
      {
        id: 'p4-g6',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence uses capital letters in all the right places?',
        options: [
          'on friday, sam went to belfast.',
          'On Friday, Sam went to Belfast.',
          'On friday, Sam went to belfast.',
          'On Friday, sam went to Belfast.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Capital letters are needed for sentence starts, days (Friday), names (Sam), and places (Belfast).',
      },
      {
        id: 'p4-g7',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Pick the word that means FULL OF care:\nMia is a ___ painter.',
        options: ['careless', 'careful', 'cared', 'caringly'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Suffix "-ful" means "full of" ("careful"), whereas "-less" means "without".',
      },
      {
        id: 'p4-g8',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Pick the right spelling:\nThe ___ played together in the yard.',
        options: ['freinds', 'frends', 'friends', 'frinds'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Common P4 tricky vowel spelling: "friends" (fri-end).',
      },
    ],
  },

  // =========================================================================
  // PRIMARY 5 BASELINE QUICK-CHECK
  // =========================================================================
  P5: {
    yearGroup: 'P5',
    levelLabel: 'P5',
    title: 'Primary 5 Literacy Baseline Quick-Check',
    passageTitle: 'The Rainy Harbour',
    passage: [
      'Heavy rain tapped against the windows of the little harbour café while Aoife stirred her hot chocolate. Outside, fishing boats bobbed gently on the grey tide, their ropes creaking in the wind.',
      'Across the pier, a bright yellow ferry sounded its deep horn and glided slowly toward the stone slipway.',
      'Aoife’s granda folded his soggy newspaper and tapped her arm. "Time to pull on your waterproofs, Captain," he laughed warmly. "If we hurry, we can catch the early crossing before the mist rolls down the hills."',
      'Aoife grabbed her hood and grinned, glad the damp weather had not spoiled their island trip.',
    ].join('\n\n'),
    questions: [
      // Part 1: Reading Comprehension (5 questions)
      {
        id: 'p5-r1',
        part: 'reading',
        skill: 'Literal',
        prompt: 'What was Aoife drinking inside the harbour café?',
        options: ['Apple juice', 'Hot chocolate', 'Warm soup', 'Tea'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: the first sentence states Aoife "stirred her hot chocolate".',
      },
      {
        id: 'p5-r2',
        part: 'reading',
        skill: 'Literal',
        prompt: 'What colour was the ferry approaching the slipway?',
        options: ['Grey', 'Green', 'Bright yellow', 'Dark blue'],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: the passage describes "a bright yellow ferry".',
      },
      {
        id: 'p5-r3',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'What does the word "soggy" tell us about Granda’s newspaper?',
        options: [
          'It was brand new',
          'It was very wet and soft',
          'It had bright pictures',
          'It was torn in half',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Vocabulary: "soggy" means soaked or very damp from the heavy rain.',
      },
      {
        id: 'p5-r4',
        part: 'reading',
        skill: 'Inference',
        prompt: 'Why did Granda call Aoife "Captain"?',
        options: [
          'She really drives the ferry',
          'It is her actual first name',
          'He was being playful and fond before their boat trip',
          'She was wearing a sailor uniform',
        ],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference: Granda "laughed warmly" and used a playful nickname linked to going on a boat.',
      },
      {
        id: 'p5-r5',
        part: 'reading',
        skill: 'Inference',
        prompt: 'Why did Granda want to catch the early crossing?',
        options: [
          'Before thick mist came down from the hills',
          'Because the café was closing',
          'Because Aoife forgot her coat',
          'To buy a dry newspaper',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Cause-and-effect link: Granda mentions catching the early crossing "before the mist rolls down the hills".',
      },

      // Part 2: GPS (8 questions)
      {
        id: 'p5-g1',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Choose the correct irregular past-tense verb:\nLast week, Conor ___ a great adventure story.',
        options: ['writed', 'wrote', 'writes', 'writing'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Irregular past tense: the past tense of "write" is "wrote" (not "writed").',
      },
      {
        id: 'p5-g2',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Where should the apostrophe go to show the coat belongs to ONE boy?',
        options: [
          'The boys’ coat was muddy.',
          'The boy’s coat was muddy.',
          'The boys coat’s was muddy.',
          'The bo’ys coat was muddy.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Singular possession places the apostrophe before the "s": "boy’s coat".',
      },
      {
        id: 'p5-g3',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Choose the right word:\nThe pupils left ___ reading folders on the shelf.',
        options: ['there', 'they’re', 'their', 'theirs'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Homophones: "their" shows ownership (belonging to the pupils).',
      },
      {
        id: 'p5-g4',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence punctuates a fronted time phrase correctly?',
        options: [
          'After lunch we practised, our spellings.',
          'After lunch, we practised our spellings.',
          'After, lunch we practised our spellings.',
          'After lunch we, practised our spellings.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'A comma follows a fronted adverbial phrase ("After lunch,") to separate it from the main clause.',
      },
      {
        id: 'p5-g5',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Which prefix means "again", as in reading a sentence one more time?',
        options: ['un- (unread)', 'mis- (misread)', 're- (reread)', 'dis- (disread)'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Prefix "re-" means "again" (reread = read again).',
      },
      {
        id: 'p5-g6',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Choose the correctly spelled word:\nWe borrowed three books from the school ___.',
        options: ['libary', 'libery', 'library', 'librery'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Common P5 spelling trap: keep the middle "ra" syllable in "li-bra-ry".',
      },
      {
        id: 'p5-g7',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Which sentence uses Standard English accurately?',
        options: [
          'We was excited about the school trip.',
          'We were excited about the school trip.',
          'We is excited about the school trip.',
          'We be excited about the school trip.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Subject-verb agreement in Standard English: plural "we" pairs with "were", not "was".',
      },
      {
        id: 'p5-g8',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which word is spelled accurately?',
        options: ['throught', 'thought', 'thoght', 'thort'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Second 100 "ough" pattern: "thought".',
      },
    ],
  },

  // =========================================================================
  // PRIMARY 6 BASELINE QUICK-CHECK
  // Decoupled inference and vocabulary so no item stacks obscure vocab on inference
  // =========================================================================
  P6: {
    yearGroup: 'P6',
    levelLabel: 'P6',
    title: 'Primary 6 Literacy Baseline Quick-Check',
    passageTitle: 'The Orchard Sketchbook',
    passage: [
      'Every autumn, Ciaran’s aunt let him help gather fallen apples at the back of the old orchard. While his younger sister raced between the trees filling baskets, Ciaran liked sitting on the mossy wall with his charcoal pencil.',
      'He enjoyed sketching the twisted branches and the tiny wrens darting through the brambles.',
      'One misty afternoon, he spotted an iron gate half-buried behind a curtain of ivy. Its latch had rusted solid, yet faint lettering was still carved across the top arch.',
      'Ciaran stopped on the path and looked back toward the cottage where smoke curled from the chimney, making sure his aunt was nearby before stepping closer for a better look.',
    ].join('\n\n'),
    questions: [
      // Part 1: Reading Comprehension (5 questions)
      {
        id: 'p6-r1',
        part: 'reading',
        skill: 'Literal',
        prompt: 'What did Ciaran use to draw while sitting on the mossy wall?',
        options: [
          'Watercolour paints',
          'A charcoal pencil',
          'Coloured chalks',
          'A fountain pen',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: the text states Ciaran sat "with his charcoal pencil".',
      },
      {
        id: 'p6-r2',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'What does the phrase "a curtain of ivy" help the reader picture?',
        options: [
          'Thick ivy hanging down and hiding the gate',
          'Fabric curtains hung on a washing line',
          'A single ivy leaf resting on the ground',
          'Bright flowers planted in neat rows',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Figurative vocabulary: "curtain of ivy" describes dense hanging ivy screening the iron gate from view.',
      },
      {
        id: 'p6-r3',
        part: 'reading',
        skill: 'Inference',
        prompt: 'What can we infer about the iron gate from its rusted latch and buried frame?',
        options: [
          'It was built earlier that week',
          'People walk through it every morning',
          'It has not been opened or used for a long time',
          'It belongs to the school playground',
        ],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference: being "half-buried behind ivy" with a latch "rusted solid" implies long disuse.',
      },
      {
        id: 'p6-r4',
        part: 'reading',
        skill: 'Inference',
        prompt: 'Why did Ciaran stop and look back toward the cottage before stepping closer?',
        options: [
          'He was feeling cautious and checking his aunt was still nearby',
          'He wanted to show his sister a bird',
          'He had forgotten where he left his basket',
          'He was tired and wanted to go straight inside',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference from clear behaviour: stopping and checking his aunt was nearby shows curiosity mixed with sensible caution.',
      },
      {
        id: 'p6-r5',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'What does "faint" tell us about the lettering carved across the arch?',
        options: [
          'It was painted bright red',
          'It was pale, worn, and hard to make out',
          'It had just been carved that morning',
          'It was written in giant gold letters',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Vocabulary in context: "faint lettering" means dim or faded with age and weather.',
      },

      // Part 2: GPS (8 questions)
      {
        id: 'p6-g1',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence punctuates direct speech accurately?',
        options: [
          '"Look at those carvings" whispered Ciaran.',
          '"Look at those carvings," whispered Ciaran.',
          '"Look at those carvings", whispered Ciaran.',
          'Look at those carvings, "whispered Ciaran."',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Direct speech punctuation: the comma sits INSIDE the closing inverted commas before the reporting clause.',
      },
      {
        id: 'p6-g2',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Select the right word:\nThe cyclist checked the ___ before going down the steep hill.',
        options: ['breaks', 'brakes', 'bakes', 'bricks'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Homophones: "brakes" stop a bicycle or car; "breaks" refers to shattering or a rest.',
      },
      {
        id: 'p6-g3',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Choose the sentence written consistently in the past tense.',
        options: [
          'She opened the map and traces the river.',
          'She opens the map and traced the river.',
          'She opened the map and traced the river.',
          'She opening the map and traced the river.',
        ],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Tense consistency: both coordinated verbs ("opened" and "traced") remain in the simple past tense.',
      },
      {
        id: 'p6-g4',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'What happens to the meaning of "understand" when you add the prefix "mis-"?',
        options: [
          'Understand very quickly',
          'Understand wrongly or inaccurately',
          'Understand together with a friend',
          'Understand beforehand',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Prefix "mis-" conveys doing something wrongly or badly (misunderstand).',
      },
      {
        id: 'p6-g5',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence correctly uses a plural possessive apostrophe for SEVERAL teachers?',
        options: [
          'The teacher’s staffroom was newly painted.',
          'The teachers’ staffroom was newly painted.',
          'The teachers staffroom’s was newly painted.',
          'The teache’rs staffroom was newly painted.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Plural possession on a regular "-s" noun puts the apostrophe after the "s": "teachers’".',
      },
      {
        id: 'p6-g6',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which word is spelled correctly?',
        options: ['diffrent', 'diferent', 'different', 'differant'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Key upper-KS2 spelling: "different" (double f + middle "er" + "-ent").',
      },
      {
        id: 'p6-g7',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Choose the right suffix to turn the verb "decide" into a noun:\nMaking a fair ___ took time.',
        options: ['deciding', 'decision', 'decidable', 'decidedly'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Nominalisation suffix "-sion": "decide" becomes the noun "decision".',
      },
      {
        id: 'p6-g8',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Choose the correctly spelled word:\nWe need to ___ our desks before the quiz.',
        options: ['seperate', 'separate', 'seperete', 'saparate'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Classic PTE spelling check: "separate" has "a rat" in the middle (sep-a-rat-e).',
      },
    ],
  },

  // =========================================================================
  // PRIMARY 7 BASELINE QUICK-CHECK
  // =========================================================================
  P7: {
    yearGroup: 'P7',
    levelLabel: 'P7',
    title: 'Primary 7 Literacy Baseline Quick-Check',
    passageTitle: 'The Lighthouse Logbook',
    passage: [
      'Although the automated beacon had replaced full-time lighthouse keepers decades earlier, Maeve’s great-uncle still volunteered to check the storm shutters along the headland after winter gales.',
      'Inside the circular watchroom, a leather-bound logbook lay open beneath a glass case. Its faded ink entries recorded wind speeds, passing cargo vessels, and the occasional rescue in rough seas.',
      'Maeve traced the neat handwriting from November 1962, where a keeper had noted simply: "Visibility scarcely twenty yards; lamp trimmed and steady."',
      'Standing by the thick curved window while Atlantic spray hissed against the stone below, Maeve felt a sudden respect for the quiet determination preserved on those yellowing pages.',
    ].join('\n\n'),
    questions: [
      // Part 1: Reading Comprehension (5 questions)
      {
        id: 'p7-r1',
        part: 'reading',
        skill: 'Literal',
        prompt: 'Why did Maeve’s great-uncle still visit the lighthouse after winter gales?',
        options: [
          'To light the oil lamp every evening',
          'To check the storm shutters along the headland',
          'To repair passing cargo vessels',
          'To write new entries in the 1962 logbook',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: he "volunteered to check the storm shutters along the headland after winter gales".',
      },
      {
        id: 'p7-r2',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'In the 1962 logbook entry, what does the word "scarcely" mean?',
        options: ['Easily more than', 'Hardly or barely', 'Carefully measured', 'Brightly lit'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Upper-KS2 vocabulary: "scarcely twenty yards" means barely/hardly twenty yards due to heavy storm fog.',
      },
      {
        id: 'p7-r3',
        part: 'reading',
        skill: 'Inference',
        prompt: 'What does the keeper’s brief note ("lamp trimmed and steady") suggest about their character?',
        options: [
          'They panicked easily in bad weather',
          'They were calm, dependable, and focused on duty',
          'They did not enjoy writing',
          'They wanted to leave the lighthouse immediately',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference: despite terrible weather, the calm report shows steadiness and reliability.',
      },
      {
        id: 'p7-r4',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'Why did the author choose the verb "hissed" to describe the Atlantic spray?',
        options: [
          'To suggest the sea sounded sharp, fierce, and forceful against the stone',
          'To show the ocean was warm and calm',
          'To remind the reader of a sunny beach holiday',
          'To indicate there were animals inside the tower',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Authorial word-choice/vocabulary: onomatopoeic "hissed" conveys stinging, forceful sea spray in rough weather.',
      },
      {
        id: 'p7-r5',
        part: 'reading',
        skill: 'Inference',
        prompt: 'Why is the leather-bound logbook kept beneath a glass case?',
        options: [
          'So nobody can read what is inside',
          'Because it is a valuable historical record that needs protection',
          'Because the glass helps dry out wet ink',
          'To hold down the storm shutters',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference: faded 1962 entries displayed under glass indicate local heritage preservation.',
      },

      // Part 2: GPS (8 questions)
      {
        id: 'p7-g1',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence punctuates the fronted subordinate clause accurately?',
        options: [
          'Although the sea was rough the ferry arrived on time.',
          'Although, the sea was rough, the ferry arrived on time.',
          'Although the sea was rough, the ferry arrived on time.',
          'Although the sea was rough; the ferry arrived on time.',
        ],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'A comma is needed after a fronted subordinate clause ("Although the sea was rough,"), never a semi-colon.',
      },
      {
        id: 'p7-g2',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Choose the right word:\nWe need to ___ our persuasive speeches before Friday’s assembly.',
        options: ['practice', 'practise', 'practis', 'practiced'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'UK/NI spelling rule: "practise" with an "s" is the verb; "practice" with a "c" is the noun.',
      },
      {
        id: 'p7-g3',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence uses a semi-colon correctly to join two closely linked main clauses?',
        options: [
          'The wind dropped; the fog slowly lifted across the bay.',
          'Because the wind dropped; the fog lifted across the bay.',
          'The wind dropped; and the fog lifted across the bay.',
          'The wind; dropped the fog slowly lifted.',
        ],
        correctIndex: 0,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'A semi-colon joins two independent main clauses without a coordinating conjunction.',
      },
      {
        id: 'p7-g4',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Choose the sentence in the past perfect tense.',
        options: [
          'The keeper checked the lantern.',
          'The keeper was checking the lantern.',
          'The keeper had checked the lantern before dusk.',
          'The keeper will check the lantern.',
        ],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Past perfect uses "had + past participle" ("had checked") to show an action completed before another past point.',
      },
      {
        id: 'p7-g5',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Which prefix creates the accurate opposite of "possible"?',
        options: ['unpossible', 'inpossible', 'impossible', 'dispossible'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Prefix "im-" is used before root words beginning with "p" or "m" ("impossible").',
      },
      {
        id: 'p7-g6',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Choose the right word:\nHeavy rainfall can ___ the pitch before Saturday’s match.',
        options: ['effect', 'affect', 'affection', 'effective'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          '"Affect" is the verb (to influence/change); "effect" is usually the noun (the result).',
      },
      {
        id: 'p7-g7',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which commonly tested P7 word is spelled correctly?',
        options: ['necesary', 'neccessary', 'necessary', 'neccesary'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Memory aid: one Collar (c) and two Sleeves (s) — "necessary".',
      },
      {
        id: 'p7-g8',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which sentence contains ZERO spelling mistakes?',
        options: [
          'The enviroment around the lough is definately special.',
          'The environment around the lough is definitely special.',
          'The environment around the lough is definatly special.',
          'The enviroment around the lough is definitely special.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Two frequent PTE spelling targets: "environment" (silent n) and "definitely" (finite, not "ately").',
      },
    ],
  },
};

export function getBaselineTestForYear(
  level: BaselineLevel,
): BaselineYearTest {
  return BASELINE_TESTS[level] ?? BASELINE_TESTS.P5;
}

export function scoreBaselineTest(
  test: BaselineYearTest,
  answers: Record<string, number>,
): InAppBaselineResult & {
  readingPercent: number;
  gpsPercent: number;
} {
  const readingQuestions = test.questions.filter((q) => q.part === 'reading');
  const gpsQuestions = test.questions.filter((q) => q.part === 'gps');

  const readingScore = readingQuestions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;
  const gpsScore = gpsQuestions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;

  const readingTotal = readingQuestions.length;
  const gpsTotal = gpsQuestions.length;
  const totalScore = readingScore + gpsScore;
  const totalQuestions = test.questions.length;

  const readingPercent =
    readingTotal > 0 ? Math.round((readingScore / readingTotal) * 100) : 0;
  const gpsPercent =
    gpsTotal > 0 ? Math.round((gpsScore / gpsTotal) * 100) : 0;
  const percentScore =
    totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

  const suggestedWeakStrands: LiteracyStrandName[] = [];
  if (readingPercent < 70) {
    suggestedWeakStrands.push('Reading: Comprehension & Inference');
  }
  if (gpsPercent < 70) {
    suggestedWeakStrands.push('Writing: Grammar, Punctuation & Spelling');
  }

  let suggestedTier: QuickCheckSuggestedTier;
  if (percentScore < 60) {
    suggestedTier = 'Targeted Support';
  } else if (percentScore < 80) {
    suggestedTier = 'Capable / Below Potential';
  } else {
    suggestedTier = 'On Track';
  }

  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(now.getDate()).padStart(2, '0')}`;

  return {
    date,
    yearGroup: test.yearGroup,
    readingScore,
    readingTotal,
    gpsScore,
    gpsTotal,
    totalScore,
    totalQuestions,
    percentScore,
    readingPercent,
    gpsPercent,
    suggestedWeakStrands,
    suggestedTier,
  };
}
