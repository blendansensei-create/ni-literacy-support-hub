import {
  LESSON_PHASES,
  LITERACY_STRANDS,
  LessonPhase,
  LiteracyStrandName,
  QuestionItem,
  YearGroup,
} from '../types/literacy';

export interface CuratedQuestion extends QuestionItem {
  yearGroups: YearGroup[];
}

/**
 * Curated offline NI CCEA & GL Assessment PTE Spiral Question & Activity Bank.
 * Covers all 5 literacy strands across P4–P7 and all 3 lesson phases so every
 * support group immediately has 21–24 classroom-ready smartboard items.
 */
export const CURATED_QUESTION_BANK: CuratedQuestion[] = [
  // =========================================================================
  // WARM-UP RETRIEVAL
  // =========================================================================
  {
    id: 'qb-wu-rp-1',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Sound out and blend these tricky vowel teams aloud with your partner: "bright", "float", "train", "spoon". Which letters work together in each word?',
    answer:
      'igh (bright), oa (float), ai (train), oo (spoon) — each vowel team makes one long vowel sound.',
    hint: 'Underline the two or three letters in the middle that make one single sound.',
  },
  {
    id: 'qb-wu-rp-2',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Echo Read! Listen first, then read with smooth phrasing: "The small brown robin hopped onto the wooden gate and sang a cheerful tune."',
    answer:
      'Pause briefly after "wooden gate" so your voice sounds like a storyteller, not a robot.',
    hint: 'Scoop three or four words together in one breath instead of stopping after every word.',
  },
  {
    id: 'qb-wu-rp-3',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Quick Tricky-Word Check: Spot the odd-one-out spelling sound in "said", "paid", "laid", "maid". Why is it tricky?',
    answer:
      '"said" is the odd one out — the "ai" makes a short /e/ sound instead of the long /ay/ sound.',
    hint: 'Say all four words out loud and listen carefully to the middle vowel sound.',
  },
  {
    id: 'qb-wu-rp-4',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P5', 'P6'],
    prompt:
      'Sort these "ough" words into two sound groups: "thought", "through", "bought", "brought". Which word does not rhyme with the others?',
    answer:
      '"through" is the odd one out (long /oo/ sound). "thought", "bought", and "brought" all rhyme with /or/.',
    hint: 'Put each word in a quick sentence to hear how it really sounds.',
  },
  {
    id: 'qb-wu-tl-1',
    phase: 'Warm-Up Retrieval',
    strand: 'Talking & Listening',
    yearGroups: ['P4', 'P5', 'P6', 'P7'],
    prompt:
      'Word Upgrade! Tell your partner two stronger describing words you could use instead of "big" or "nice" to describe a stormy sea.',
    answer:
      'Examples: towering, ferocious, crashing, dramatic, wild, windswept.',
    hint: 'Imagine standing on the Causeway coast watching the waves — what do you see and hear?',
  },
  {
    id: 'qb-wu-tl-2',
    phase: 'Warm-Up Retrieval',
    strand: 'Talking & Listening',
    yearGroups: ['P4', 'P5'],
    prompt:
      '30-Second Retell: Explain to your partner what happened in the last chapter or story you read using "First...", "Next...", and "Finally...".',
    answer:
      'A clear retell names the main character, the key problem, and the order of events.',
    hint: 'Hold up three fingers as you speak — one for First, one for Next, one for Finally.',
  },
  {
    id: 'qb-wu-tl-3',
    phase: 'Warm-Up Retrieval',
    strand: 'Talking & Listening',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Agree, Build, or Challenge: Your partner says, "Short books are always easier than long books." Respond politely using "I agree because..." or "I respectfully challenge that because...".',
    answer:
      'Strong answers give a clear reason — e.g., a short book or poem can still have tricky vocabulary or deep hidden meanings.',
    hint: 'Always follow your opinion with the word "because" and one example.',
  },
  {
    id: 'qb-wu-rc-1',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Read this clue: "Mia shook out her umbrella, kicked off her muddy boots, and shivered by the radiator." What is the weather like outside?',
    answer:
      'It is cold, wet, and rainy (and probably muddy) outside.',
    hint: 'Look at the three objects Mia uses: umbrella, muddy boots, and radiator.',
  },
  {
    id: 'qb-wu-rc-2',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Vocabulary Detective: "The old stone pier was weathered by decades of Atlantic gales." What does "weathered" mean here?',
    answer:
      'Worn down, roughened, or changed in appearance by long exposure to wind, rain, and sea spray.',
    hint: 'Look at the root word inside "weathered" and the clue "decades of Atlantic gales".',
  },
  {
    id: 'qb-wu-rc-3',
    phase: 'Warm-Up Retrieval',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Fact or Opinion? Decide quickly: (1) "Lough Neagh is the largest lake in the UK." (2) "Lough Neagh is the most peaceful place to visit on a Sunday."',
    answer:
      '(1) is a verifiable Fact; (2) is an Opinion based on personal feeling ("most peaceful").',
    hint: 'Ask yourself: could we check this in an atlas or encyclopaedia?',
  },
  {
    id: 'qb-wu-wc-1',
    phase: 'Warm-Up Retrieval',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Boring-to-Brilliant Opener: Change "Then the boy walked into the dark woods" by starting with an adverb or time phrase instead of "Then".',
    answer:
      'Examples: "Cautiously, the boy stepped into the shadowy woods." / "As dusk settled, the boy crept into the silent woods."',
    hint: 'Try starting with a "-ly" word (Quietly, Nervous, Slowly) followed by a comma.',
  },
  {
    id: 'qb-wu-wc-2',
    phase: 'Warm-Up Retrieval',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Quick Link: Pick the best connective to join these contrasting ideas: "The harbour looked calm at sunrise, ______ storm clouds were gathering on the horizon."',
    answer:
      '"however", "yet", or "although" (e.g., "yet storm clouds were gathering...").',
    hint: 'The two halves show a contrast — calm weather versus an approaching storm.',
  },
  {
    id: 'qb-wu-wg-1',
    phase: 'Warm-Up Retrieval',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Spelling Snap: Which word is spelled accurately? "becos", "becuz", or "because"? Share a memory trick for spelling it.',
    answer:
      '"because" — Big Elephants Can Always Understand Small Elephants!',
    hint: 'Check the hidden word "cause" at the end.',
  },
  {
    id: 'qb-wu-wg-2',
    phase: 'Warm-Up Retrieval',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Homophone Check: Choose the right words for the blanks: "______ going to leave ______ coats over ______ by the bench." (their / there / they’re)',
    answer:
      '"They’re going to leave their coats over there by the bench."',
    hint: '"They’re" = they are; "their" = belongs to them; "there" = a place (contains "here").',
  },
  {
    id: 'qb-wu-wg-3',
    phase: 'Warm-Up Retrieval',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Apostrophe Quick-Fire: Does "the pupils’ coats" mean coats belonging to one pupil or more than one pupil?',
    answer:
      'More than one pupil — the apostrophe comes after the plural "s".',
    hint: 'Look at whether the apostrophe sits before or after the letter "s".',
  },
  {
    id: 'qb-wu-wg-4',
    phase: 'Warm-Up Retrieval',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P4', 'P5', 'P6', 'P7'],
    prompt:
      'Syllable Clap: Break "library" and "different" into clear syllables so no middle letters disappear when you write them.',
    answer:
      'li · bra · ry (keep the "ra") and dif · fer · ent (keep the "er").',
    hint: 'Say the word slowly like a robot so you hear every single syllable.',
  },

  // =========================================================================
  // CORE LESSON FOCUS
  // =========================================================================
  {
    id: 'qb-cf-rp-1',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Chunk & Decode: Break these longer words into smaller friendly chunks before reading them aloud: "raindrop", "sunflower", "playground", "footprints".',
    answer:
      'rain + drop, sun + flow + er, play + ground, foot + prints.',
    hint: 'Cover the second half of the word with your finger, read the first half, then join them.',
  },
  {
    id: 'qb-cf-rp-2',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Punctuation Voice Check: Read this dialogue aloud twice — once flat, and once using the punctuation clues: "Wait!" shouted Sam. "Did you hear that scratch behind the shed?"',
    answer:
      'Voice rises urgently on "Wait!", pauses at the full stop, and lifts at the end of the question.',
    hint: 'Let the exclamation mark and question mark act like road signs for your voice.',
  },
  {
    id: 'qb-cf-rp-3',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Prefix & Suffix Spotlight: Find the root word inside "unhelpful", "carelessly", and "replaying". How does the start or end change the meaning?',
    answer:
      'help (un- = not, -ful = full of), care (-less = without, -ly = how), play (re- = again, -ing = happening now).',
    hint: 'Strip away the prefix at the front and the suffix at the back to uncover the base word.',
  },
  {
    id: 'qb-cf-rc-1',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      '"Conor tucked his hands deep into his sleeves and watched the grey fog roll over the lough." What can you infer about the weather and how Conor is feeling?',
    answer:
      'It is cold, damp, and misty; Conor feels chilly and perhaps quiet, lonely, or deep in thought.',
    hint: 'Point to one action clue ("tucked his hands deep") and one setting clue ("grey fog").',
  },
  {
    id: 'qb-cf-rc-2',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P4', 'P5'],
    prompt:
      '"Niamh checked the hallway clock for the fourth time and tapped her trainers against the step." Why is Niamh doing this? Use evidence from the sentence.',
    answer:
      'She is impatient, nervous, or eager to leave — we know because she keeps checking the clock and tapping her feet.',
    hint: 'Ask: what makes people check the time over and over again?',
  },
  {
    id: 'qb-cf-rc-3',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Show, Don’t Tell: "Mr Kelly’s smile vanished the moment he spotted the shattered greenhouse pane." What word could describe how Mr Kelly feels, and which phrase proves it?',
    answer:
      'Shocked, dismayed, or cross — proved by "his smile vanished the moment he spotted...".',
    hint: 'Quote the exact two or three words that show his expression suddenly changing.',
  },
  {
    id: 'qb-cf-rc-4',
    phase: 'Core Lesson Focus',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P6', 'P7'],
    prompt:
      '2-Mark PTE Inference Practice: "Although Orla insisted she was fine, she kept her sketchbook snapped shut and stared at her desk." Give two clues that Orla might not really feel fine.',
    answer:
      '1) She kept her sketchbook snapped shut (hiding her work). 2) She stared down at her desk instead of making eye contact.',
    hint: 'A 2-mark answer needs two distinct pieces of evidence from the sentence.',
  },
  {
    id: 'qb-cf-tl-1',
    phase: 'Core Lesson Focus',
    strand: 'Talking & Listening',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Active Listening Partner Task: Listen while your partner shares their idea, then ask ONE open question starting with "Why..." or "How..." to help them expand it.',
    answer:
      'Open questions (like "How did you know the character was nervous?") invite full explanations instead of one-word answers.',
    hint: 'Avoid questions that can be answered with just "yes" or "no".',
  },
  {
    id: 'qb-cf-tl-2',
    phase: 'Core Lesson Focus',
    strand: 'Talking & Listening',
    yearGroups: ['P4', 'P5', 'P6', 'P7'],
    prompt:
      'Hot-Seating the Character: Imagine you are the main character right before the problem happens. Answer two questions from the group in role, using clues from the text.',
    answer:
      'Strong answers speak in the first person ("I felt...") and refer directly to story details.',
    hint: 'Think about what your character wanted most at that moment in the story.',
  },
  {
    id: 'qb-cf-wc-1',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Order for Suspense: Arrange these three sentences to build maximum tension: (A) The rusty latch clicked open. (B) Everything in the barn fell silent. (C) A long shadow stretched across the floorboards.',
    answer:
      'B → C → A works powerfully: stillness first, then an eerie clue, then sudden movement.',
    hint: 'Which sentence makes the reader wait the longest before the action happens?',
  },
  {
    id: 'qb-cf-wc-2',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Expand the Kernel Sentence: Turn "The dog barked." into one vivid sentence that tells us WHERE, WHEN, and HOW it barked.',
    answer:
      'Example: "At the edge of the misty lane, the soaked terrier barked fiercely as the headlights approached."',
    hint: 'Add a fronted phrase for where/when and one precise verb or adverb for how.',
  },
  {
    id: 'qb-cf-wc-3',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Paragraph Cohesion: Write a smooth topic sentence to open a second paragraph in a report about Irish red squirrels, moving from "Appearance" to "Habitat & Diet".',
    answer:
      'Example: "Beyond their distinctive russet coats, red squirrels depend on dense woodland canopies for both shelter and food."',
    hint: 'Briefly link back to the previous paragraph before introducing the new focus.',
  },
  {
    id: 'qb-cf-wg-1',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Fix Three Mistakes: "on saturday morning we went to bangor beach and ate chips"',
    answer:
      '"On Saturday morning, we went to Bangor Beach and ate chips." (Capitals for On, Saturday, Bangor Beach + full stop; optional comma after morning).',
    hint: 'Check the start of the sentence, days of the week, place names, and the ending.',
  },
  {
    id: 'qb-cf-wg-2',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Fronted Adverbial Punctuation: Where does the comma belong, and why? "Without making a single sound the fox slipped beneath the hedge."',
    answer:
      '"Without making a single sound, the fox slipped beneath the hedge." — the comma separates the fronted adverbial phrase from the main clause.',
    hint: 'Find the main action ("the fox slipped...") — everything before it sets the scene.',
  },
  {
    id: 'qb-cf-wg-3',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Speech Punctuation Challenge: Punctuate this line accurately: "watch out for the loose cobbles warned granda"',
    answer:
      '"Watch out for the loose cobbles!" warned Granda. (Or with a comma inside the speech marks before "warned").',
    hint: 'Remember: opening speech marks, capital letter, punctuation INSIDE the closing speech marks, then reporting clause.',
  },
  {
    id: 'qb-cf-wg-4',
    phase: 'Core Lesson Focus',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Spot the Standard English Error: Correct this sentence for a formal report: "We was pleased that the team done so well in the tournament."',
    answer:
      '"We were pleased that the team did so well in the tournament."',
    hint: 'Check the two verbs: "was" with plural "we", and "done" without "has/had".',
  },

  // =========================================================================
  // STRETCH & REASONING
  // =========================================================================
  {
    id: 'qb-sr-rp-1',
    phase: 'Stretch & Reasoning',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5'],
    prompt:
      'Fluency Coach: If a classmate gets stuck on the word "frightened", what are two smart strategies they should try before asking an adult?',
    answer:
      '1) Spot familiar chunks ("fright" + "en" + "ed" / "igh" sound). 2) Re-read the whole sentence to check it makes sense.',
    hint: 'Think about looking inside the word AND using the rest of the sentence.',
  },
  {
    id: 'qb-sr-rp-2',
    phase: 'Stretch & Reasoning',
    strand: 'Reading: Phonics & Fluency',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Why does changing where you pause change the meaning? Compare: "Let’s eat, Grandad!" vs "Let’s eat Grandad!"',
    answer:
      'The comma signals a direct address pause — without it, it sounds like Grandad is dinner!',
    hint: 'Read both versions aloud and notice how your voice drops or pauses at the comma.',
  },
  {
    id: 'qb-sr-rc-1',
    phase: 'Stretch & Reasoning',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P4', 'P5', 'P6', 'P7'],
    prompt:
      'Author’s Craft: Why might a writer use three very short sentences in a row during an exciting chase scene?',
    answer:
      'Short sentences speed up the reading pace, mimic a racing heartbeat, and create urgency and suspense.',
    hint: 'Compare how fast short choppy sentences feel next to long flowing ones.',
  },
  {
    id: 'qb-sr-rc-2',
    phase: 'Stretch & Reasoning',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Word-Choice Impact: Compare "The storm hit the village" with "The storm battered the village." Why is "battered" a more powerful verb choice?',
    answer:
      '"Battered" suggests repeated, violent force and damage, whereas "hit" feels brief and plain.',
    hint: 'Picture what each verb looks and sounds like during a fierce winter gale.',
  },
  {
    id: 'qb-sr-rc-3',
    phase: 'Stretch & Reasoning',
    strand: 'Reading: Comprehension & Inference',
    yearGroups: ['P6', 'P7'],
    prompt:
      'PTE Reasoning Stem: An author writes, "The clocktower loomed over the silent square." Explain what the verb "loomed" suggests about the mood of the scene.',
    answer:
      '"Loomed" makes the tower feel huge, shadowy, and slightly threatening or ominous rather than welcoming.',
    hint: 'Would you use the word "loomed" for a cosy cottage on a sunny day? Why not?',
  },
  {
    id: 'qb-sr-tl-1',
    phase: 'Stretch & Reasoning',
    strand: 'Talking & Listening',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Justify Your Choice: Which character in our current text showed the most courage? Convince your group in two clear sentences using evidence.',
    answer:
      'A persuasive answer states a clear choice, links it to a specific brave action, and explains why it mattered.',
    hint: 'Use the frame: "I believe ___ was most courageous because when ___, they chose to...".',
  },
  {
    id: 'qb-sr-tl-2',
    phase: 'Stretch & Reasoning',
    strand: 'Talking & Listening',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Mini-Debate (2 Minutes): Should primary schools have a 15-minute quiet reading slot every afternoon? Prepare ONE strong argument for AND ONE counter-argument.',
    answer:
      'For: builds vocabulary, calm focus, and reading stamina. Against: squeezes time from practical subjects like PE or art.',
    hint: 'Strong speakers anticipate what the other side might say first.',
  },
  {
    id: 'qb-sr-wc-1',
    phase: 'Stretch & Reasoning',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Show, Don’t Tell Rewrite: Replace the telling sentence "Liam was terrified." with two clues that SHOW his fear without using the word "scared" or "terrified".',
    answer:
      'Example: "Liam’s knees trembled as he pressed his back against the cold wall, barely daring to breathe."',
    hint: 'Describe what happens to a character’s hands, breath, voice, or eyes when they feel afraid.',
  },
  {
    id: 'qb-sr-wc-2',
    phase: 'Stretch & Reasoning',
    strand: 'Writing: Composition & Structure',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Editor’s Red Pen: Trim the repetition in this draft without losing meaning: "The very tiny little boat moved slowly and gradually across the calm, quiet, peaceful water."',
    answer:
      'Example: "The tiny boat glided silently across the glassy water." — one sharp verb and adjective beats three repeated synonyms.',
    hint: 'Cut words that mean the exact same thing ("tiny/little", "slowly/gradually") and pick one strong verb.',
  },
  {
    id: 'qb-sr-wg-1',
    phase: 'Stretch & Reasoning',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P4', 'P5', 'P6'],
    prompt:
      'Spot & Fix Two Errors: "because the ferry was delayed we waited in the cafe and read our books"',
    answer:
      '"Because the ferry was delayed, we waited in the café and read our books." (Capital B, comma after fronted subordinate clause, full stop).',
    hint: 'Check the capital letter, the comma after the "because" clause, and the end punctuation.',
  },
  {
    id: 'qb-sr-wg-2',
    phase: 'Stretch & Reasoning',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Upgrade the Join: Replace the comma splice with a semi-colon OR a subordinating conjunction: "The rain lashed the windows, the lantern stayed bright."',
    answer:
      '"The rain lashed the windows; the lantern stayed bright." OR "Although the rain lashed the windows, the lantern stayed bright."',
    hint: 'Two complete main clauses cannot be glued together with just a comma.',
  },
  {
    id: 'qb-sr-wg-3',
    phase: 'Stretch & Reasoning',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P6', 'P7'],
    prompt:
      'Subordinate Clause Flip: Move the subordinate clause to the front and punctuate carefully: "We packed our waterproofs before the mist rolled down the mountain."',
    answer:
      '"Before the mist rolled down the mountain, we packed our waterproofs." (Notice the comma is now required!).',
    hint: 'When a subordinate clause moves to the front of a sentence, what punctuation mark follows it?',
  },
  {
    id: 'qb-sr-wg-4',
    phase: 'Stretch & Reasoning',
    strand: 'Writing: Grammar, Punctuation & Spelling',
    yearGroups: ['P5', 'P6', 'P7'],
    prompt:
      'Modal Verb Nuance: How does the meaning shift between "We might win the cup", "We should win the cup", and "We will win the cup"?',
    answer:
      'They move from low certainty ("might"), to expectation/advice ("should"), to full certainty ("will").',
    hint: 'Rank the three sentences from least certain to most certain.',
  },
];

/**
 * Builds a balanced 21–24 item Spiral Question & Activity Bank tailored to a
 * group's year group and focus strands, seamlessly preserving any custom or
 * AI-generated questions saved on the group's lesson plan.
 */
export function buildSpiralQuestionBank(params: {
  yearGroup: YearGroup;
  focusStrands: LiteracyStrandName[];
  customQuestions?: QuestionItem[];
  targetPerPhase?: number;
}): QuestionItem[] {
  const {
    yearGroup,
    focusStrands,
    customQuestions = [],
    targetPerPhase = 8,
  } = params;

  const result: QuestionItem[] = [];
  const seenPrompts = new Set<string>();

  const addUnique = (q: QuestionItem) => {
    const key = q.prompt.trim().toLowerCase();
    if (!key || seenPrompts.has(key)) return;
    seenPrompts.add(key);
    result.push(q);
  };

  for (const phase of LESSON_PHASES) {
    // 1. Always preserve custom / AI-generated questions for this phase first
    const customInPhase = customQuestions.filter((q) => q.phase === phase);
    customInPhase.forEach(addUnique);

    // 2. Rank curated questions in this phase by focus strand + year group fit
    const candidates = CURATED_QUESTION_BANK.filter((q) => q.phase === phase).map(
      (q) => {
        const matchesStrand = focusStrands.includes(q.strand);
        const matchesYear = q.yearGroups.includes(yearGroup);
        const score = (matchesStrand ? 4 : 0) + (matchesYear ? 2 : 0);
        return { q, score };
      },
    );

    candidates.sort((a, b) => b.score - a.score);

    let countInPhase = result.filter((q) => q.phase === phase).length;
    for (const { q } of candidates) {
      if (countInPhase >= targetPerPhase) break;
      const before = result.length;
      addUnique({
        id: q.id,
        phase: q.phase,
        strand: q.strand,
        prompt: q.prompt,
        answer: q.answer,
        hint: q.hint,
      });
      if (result.length > before) {
        countInPhase += 1;
      }
    }
  }

  return result;
}

function normalizePhase(raw: string | undefined, fallbackIndex: number): LessonPhase {
  const lower = (raw ?? '').toLowerCase();
  if (lower.includes('warm') || lower.includes('retriev')) {
    return 'Warm-Up Retrieval';
  }
  if (lower.includes('stretch') || lower.includes('reason') || lower.includes('challeng')) {
    return 'Stretch & Reasoning';
  }
  if (lower.includes('core') || lower.includes('main') || lower.includes('focus')) {
    return 'Core Lesson Focus';
  }
  return LESSON_PHASES[fallbackIndex % LESSON_PHASES.length];
}

function normalizeStrand(
  raw: string | undefined,
  fallback: LiteracyStrandName,
): LiteracyStrandName {
  const lower = (raw ?? '').toLowerCase();
  if (!lower) return fallback;
  const exact = LITERACY_STRANDS.find((s) => s.name.toLowerCase() === lower);
  if (exact) return exact.name;
  if (lower.includes('talk') || lower.includes('listen')) return 'Talking & Listening';
  if (lower.includes('phon') || lower.includes('fluen')) return 'Reading: Phonics & Fluency';
  if (lower.includes('comp') || lower.includes('infer')) {
    return 'Reading: Comprehension & Inference';
  }
  if (lower.includes('compos') || lower.includes('struct')) {
    return 'Writing: Composition & Structure';
  }
  if (
    lower.includes('gram') ||
    lower.includes('punct') ||
    lower.includes('spell') ||
    lower.includes('gps')
  ) {
    return 'Writing: Grammar, Punctuation & Spelling';
  }
  return fallback;
}

function extractJsonBlock(rawText: string): string {
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  const firstBracket = rawText.indexOf('[');
  const firstBrace = rawText.indexOf('{');
  const start =
    firstBracket >= 0 && (firstBrace < 0 || firstBracket < firstBrace)
      ? firstBracket
      : firstBrace;
  if (start >= 0) {
    const endChar = rawText[start] === '[' ? ']' : '}';
    const end = rawText.lastIndexOf(endChar);
    if (end > start) return rawText.slice(start, end + 1);
  }
  return rawText.trim();
}

export interface AiLessonPlanDraft {
  title?: string;
  objective?: string;
  warmUp: string;
  coreFocus: string;
  stretchReasoning: string;
  resources?: string;
  teacherNotes?: string;
  successCriteria?: string[];
}

export function parseAiLessonPlanDraft(rawText: string): AiLessonPlanDraft {
  const cleaned = extractJsonBlock(rawText);
  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const warmUp =
      typeof parsed.warmUp === 'string'
        ? parsed.warmUp.trim()
        : typeof parsed.warmUpRetrieval === 'string'
          ? parsed.warmUpRetrieval.trim()
          : '';
    const coreFocus =
      typeof parsed.coreFocus === 'string'
        ? parsed.coreFocus.trim()
        : typeof parsed.coreLessonFocus === 'string'
          ? parsed.coreLessonFocus.trim()
          : '';
    const stretchReasoning =
      typeof parsed.stretchReasoning === 'string'
        ? parsed.stretchReasoning.trim()
        : typeof parsed.stretch === 'string'
          ? parsed.stretch.trim()
          : '';

    if (warmUp || coreFocus || stretchReasoning) {
      return {
        title: typeof parsed.title === 'string' ? parsed.title.trim() : undefined,
        objective:
          typeof parsed.objective === 'string'
            ? parsed.objective.trim()
            : typeof parsed.walt === 'string'
              ? parsed.walt.trim()
              : undefined,
        warmUp: warmUp || 'Quick 5-minute retrieval of prior focus words and oral rehearsal.',
        coreFocus:
          coreFocus || 'Teacher modelling followed by guided partner practice on the focus strand.',
        stretchReasoning:
          stretchReasoning || 'Independent reasoning challenge and reflective plenary check.',
        resources:
          typeof parsed.resources === 'string' ? parsed.resources.trim() : undefined,
        teacherNotes:
          typeof parsed.teacherNotes === 'string'
            ? parsed.teacherNotes.trim()
            : typeof parsed.notes === 'string'
              ? parsed.notes.trim()
              : undefined,
        successCriteria: Array.isArray(parsed.successCriteria)
          ? parsed.successCriteria
              .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
              .map((item) => item.trim())
          : undefined,
      };
    }
  } catch {
    // Fall back to clean plain-text parsing below
  }

  const sections = rawText
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    warmUp:
      sections[0] ||
      '5-minute oral retrieval and focus vocabulary warm-up.',
    coreFocus:
      sections[1] ||
      rawText.trim().slice(0, 400) ||
      'Guided modelling and structured group literacy task.',
    stretchReasoning:
      sections[2] ||
      'Stretch prompt asking pupils to justify their choices using text clues.',
  };
}

export function parseAiGeneratedQuestions(
  rawText: string,
  fallbackStrand: LiteracyStrandName,
): QuestionItem[] {
  const cleaned = extractJsonBlock(rawText);
  const stamp = Date.now();

  try {
    const parsed = JSON.parse(cleaned) as unknown;
    const rawArray = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' &&
          parsed !== null &&
          Array.isArray((parsed as { questions?: unknown[] }).questions)
        ? (parsed as { questions: unknown[] }).questions
        : [];

    const items: QuestionItem[] = [];
    rawArray.forEach((entry, idx) => {
      if (typeof entry !== 'object' || entry === null) return;
      const obj = entry as Record<string, unknown>;
      const prompt = typeof obj.prompt === 'string' ? obj.prompt.trim() : '';
      const answer = typeof obj.answer === 'string' ? obj.answer.trim() : '';
      const hint = typeof obj.hint === 'string' ? obj.hint.trim() : undefined;
      if (!prompt) return;

      items.push({
        id: `q-ai-${stamp}-${idx}`,
        phase: normalizePhase(
          typeof obj.phase === 'string' ? obj.phase : undefined,
          idx,
        ),
        strand: normalizeStrand(
          typeof obj.strand === 'string' ? obj.strand : undefined,
          fallbackStrand,
        ),
        prompt,
        answer:
          answer ||
          'Discuss pupil responses together and highlight clear evidence or reasoning.',
        hint: hint && hint.length > 0 ? hint : undefined,
      });
    });

    if (items.length > 0) {
      return items.slice(0, 6);
    }
  } catch {
    // Graceful fallback if model returns numbered prose
  }

  const fallbackLines = rawText
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').trim())
    .filter((line) => line.length >= 18)
    .slice(0, 5);

  return fallbackLines.map((line, idx) => ({
    id: `q-ai-${stamp}-${idx}`,
    phase: LESSON_PHASES[idx % LESSON_PHASES.length],
    strand: fallbackStrand,
    prompt: line,
    answer: 'Invite pupils to share and justify their answers aloud with a partner.',
  }));
}
