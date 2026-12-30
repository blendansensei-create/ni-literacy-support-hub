import {
  InAppBaselineResult,
  LiteracyStrandName,
  QuickCheckSuggestedTier,
  YearGroup,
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
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  strand: BaselineQuestionStrand;
  teacherExplanation: string;
}

export interface BaselineYearTest {
  yearGroup: YearGroup;
  title: string;
  passageTitle: string;
  passage: string;
  questions: BaselineTestQuestion[];
}

export const BASELINE_TESTS: Record<YearGroup, BaselineYearTest> = {
  // =========================================================================
  // PRIMARY 4 BASELINE QUICK-CHECK
  // =========================================================================
  P4: {
    yearGroup: 'P4',
    title: 'Primary 4 Literacy Baseline Quick-Check',
    passageTitle: 'The Lost Lunchbox',
    passage:
      'On Tuesday morning, Finn hurried through the school gates with his green backpack swinging on one shoulder. When the bell rang for break, he reached inside his bag for his red lunchbox, but it was not there. Finn frowned and checked under his coat peg in the corridor. Nothing! Just then, Mrs Brady came past carrying a shiny red box with a tiny football sticker on the lid. "Did someone drop this by the bicycle shed?" she asked with a warm smile. Finn beamed and raised his hand. He promised himself he would always zip his bag tightly before walking to school.',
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
          'Literal retrieval: the text states Finn reached for his "red lunchbox" (his backpack was green).',
      },
      {
        id: 'p4-r2',
        part: 'reading',
        skill: 'Literal',
        prompt: 'Where did Mrs Brady find the lunchbox?',
        options: [
          'Under the coat peg',
          'In the classroom',
          'By the bicycle shed',
          'On the football pitch',
        ],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Literal retrieval: Mrs Brady asks, "Did someone drop this by the bicycle shed?"',
      },
      {
        id: 'p4-r3',
        part: 'reading',
        skill: 'Inference',
        prompt: 'How did Finn feel when he saw Mrs Brady holding the red box?',
        options: [
          'Cross and tired',
          'Happy and relieved',
          'Worried and shy',
          'Bored and sleepy',
        ],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference from action: "Finn beamed and raised his hand" shows relief and happiness.',
      },
      {
        id: 'p4-r4',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'In the story, the word "beamed" means that Finn...',
        options: [
          'shouted loudly',
          'ran very fast',
          'smiled brightly',
          'looked confused',
        ],
        correctIndex: 2,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Vocabulary in context: "beamed" means gave a big, bright smile.',
      },
      {
        id: 'p4-r5',
        part: 'reading',
        skill: 'Inference',
        prompt: 'Why did the lunchbox probably fall out of Finn’s bag?',
        options: [
          'His bag was not zipped shut',
          'The box was too small',
          'Someone hid it as a joke',
          'He left it on the kitchen table',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference: at the end, Finn promises he will "always zip his bag tightly", implying it had been left open.',
      },

      // Part 2: GPS (8 questions)
      {
        id: 'p4-g1',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Choose the right past-tense verb: Yesterday, we ___ to the park after school.',
        options: ['walk', 'walked', 'walking', 'walks'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Regular past tense: "Yesterday" signals the past-tense form "walked".',
      },
      {
        id: 'p4-g2',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence has the right end punctuation?',
        options: [
          'Where did you put your reading book.',
          'Where did you put your reading book!',
          'Where did you put your reading book?',
          'Where did you put your reading book,',
        ],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Question punctuation: sentences starting with "Where" that ask for information end with a question mark.',
      },
      {
        id: 'p4-g3',
        part: 'gps',
        gpsTopic: 'Homophones',
        prompt: 'Pick the right word to finish the sentence: I can ___ the birds singing outside.',
        options: ['here', 'hear', 'hair', 'hare'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Homophones: "hear" (contains "ear") relates to listening; "here" is a place.',
      },
      {
        id: 'p4-g4',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Add a prefix to "happy" to make a word meaning NOT happy.',
        options: ['rehappy', 'unhappy', 'dishappy', 'prehappy'],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Prefix "un-" reverses the meaning of the root adjective "happy" to "unhappy".',
      },
      {
        id: 'p4-g5',
        part: 'gps',
        gpsTopic: 'Spelling',
        prompt: 'Which high-frequency word is spelled correctly?',
        options: ['becos', 'becuase', 'because', 'becauze'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Key KS1/P4 high-frequency spelling: "because".',
      },
      {
        id: 'p4-g6',
        part: 'gps',
        gpsTopic: 'Punctuation',
        prompt: 'Which sentence uses capital letters correctly?',
        options: [
          'on friday, sam visited belfast.',
          'On Friday, Sam visited Belfast.',
          'On friday, Sam visited belfast.',
          'On Friday, sam visited Belfast.',
        ],
        correctIndex: 1,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Capital letters are needed for sentence starts, days of the week (Friday), names (Sam), and places (Belfast).',
      },
      {
        id: 'p4-g7',
        part: 'gps',
        gpsTopic: 'Prefixes & Suffixes',
        prompt: 'Choose the best suffix to show someone is FULL OF care: Mia is a ___ painter.',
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
        prompt: 'Choose the correct spelling of the word in this sentence: The ___ played in the yard.',
        options: ['freinds', 'frends', 'friends', 'frinds'],
        correctIndex: 2,
        strand: 'Writing (Grammar, Punctuation & Spelling / GPS)',
        teacherExplanation:
          'Common P4 tricky vowel spelling: "friends" (i before e — "fri-end").',
      },
    ],
  },

  // =========================================================================
  // PRIMARY 5 BASELINE QUICK-CHECK
  // =========================================================================
  P5: {
    yearGroup: 'P5',
    title: 'Primary 5 Literacy Baseline Quick-Check',
    passageTitle: 'The Rainy Harbour',
    passage:
      'Heavy rain drummed against the windows of the little harbour café while Aoife stirred her hot chocolate. Outside, fishing boats bobbed gently on the grey tide, their ropes creaking as the wind shifted. Across the pier, a bright yellow ferry sounded its deep horn and glided slowly toward the stone slipway. Aoife’s granda folded his soggy newspaper and tapped her elbow. "Time to pull on your waterproofs, Captain," he chuckled. "If we hurry, we can still catch the early crossing before the mist rolls down the hills." Aoife grabbed her hood and grinned, glad the damp weather had not spoiled their island trip.',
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
          'Inference: Granda "chuckled" and used an affectionate nickname linked to going on a boat.',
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
          'Literal/inferential link: Granda mentions catching the early crossing "before the mist rolls down the hills".',
      },

      // Part 2: GPS (8 questions)
      {
        id: 'p5-g1',
        part: 'gps',
        gpsTopic: 'Tense',
        prompt: 'Choose the correct irregular past-tense verb: Last week, Conor ___ a great adventure story.',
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
        prompt: 'Choose the right word: The pupils left ___ reading folders on the shelf.',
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
        prompt: 'Choose the correctly spelled word: We borrowed three books from the school ___.',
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
  // =========================================================================
  P6: {
    yearGroup: 'P6',
    title: 'Primary 6 Literacy Baseline Quick-Check',
    passageTitle: 'The Orchard Sketchbook',
    passage:
      'Every autumn, Ciaran’s aunt let him help gather windfall apples at the back of the old orchard. While his younger sister raced between the trees filling baskets, Ciaran preferred to perch on the low mossy wall with his charcoal pencil. He liked sketching the twisted branches and the tiny wrens darting through the brambles. One misty afternoon, he noticed an iron gate half-buried behind a curtain of ivy. Its latch had rusted solid, yet faint lettering was still carved across the top arch. Ciaran hesitated, glancing back toward the cottage where smoke curled steadily from the chimney. He slipped his sketchbook into his coat pocket and stepped closer for a better look.',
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
        prompt: 'Why did Ciaran glance back toward the cottage before stepping closer?',
        options: [
          'He was checking for safety and feeling a little cautious',
          'He wanted to show his sister a bird',
          'He had forgotten where he left his basket',
          'He was tired and wanted to go straight inside',
        ],
        correctIndex: 0,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Inference from character behaviour: "hesitated, glancing back" signals curiosity mixed with caution.',
      },
      {
        id: 'p6-r5',
        part: 'reading',
        skill: 'Vocabulary',
        prompt: 'Which word is closest in meaning to "hesitated"?',
        options: ['Sprinted', 'Paused uncertainly', 'Shouted eagerly', 'Laughed loudly'],
        correctIndex: 1,
        strand: 'Reading (Comprehension & Inference)',
        teacherExplanation:
          'Vocabulary: "hesitated" means paused briefly because of uncertainty.',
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
        prompt: 'Select the right word: The cyclist checked the ___ before going down the steep hill.',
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
        prompt: 'Choose the right suffix to turn the verb "decide" into a noun: Making a fair ___ took time.',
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
        prompt: 'Choose the correctly spelled word: We need to ___ our desks before the quiz.',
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
    title: 'Primary 7 Literacy Baseline Quick-Check',
    passageTitle: 'The Lighthouse Logbook',
    passage:
      'Although the automated beacon had replaced full-time lighthouse keepers decades earlier, Maeve’s great-uncle still volunteered to check the storm shutters along the headland after winter gales. Inside the circular watchroom, a leather-bound logbook lay open beneath a glass case. Its faded ink entries recorded wind speeds, passing cargo vessels, and the occasional rescue in rough seas. Maeve traced the neat handwriting from November 1962, where a keeper had noted simply: "Visibility scarcely twenty yards; lamp trimmed and steady." Standing by the thick curved window while Atlantic spray hissed against the stone below, Maeve felt a sudden respect for the quiet determination preserved on those yellowing pages.',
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
          'Inference: despite terrible visibility, the understated report shows calm professionalism and reliability.',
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
        prompt: 'Choose the right word: We need to ___ our persuasive speeches before Friday’s assembly.',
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
        prompt: 'Choose the right word: Heavy rainfall can ___ the pitch before Saturday’s match.',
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

export function getBaselineTestForYear(yearGroup: YearGroup): BaselineYearTest {
  return BASELINE_TESTS[yearGroup] ?? BASELINE_TESTS.P5;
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
