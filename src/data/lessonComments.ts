import { LessonPlan, LiteracyStrandName } from '../types/literacy';

export interface StrandCommentSet {
  positive: string[];
  development: string[];
}

/**
 * Primary NI CCEA Literacy Support quick-comment bank.
 * Organized by Literacy Strand with 6 core positive chips and 6 core
 * development/next-step chips per strand (plus extended rotation pools).
 * 100% offline, zero PII.
 */
export const STRAND_COMMENT_BANK: Record<LiteracyStrandName, StrandCommentSet> = {
  'Talking & Listening': {
    positive: [
      'Contributed thoughtful ideas clearly in group discussion',
      'Listened attentively and built on a partner’s answer',
      'Explained reasoning aloud in full sentences',
      'Used new topic vocabulary confidently when speaking',
      'Took turns respectfully and asked relevant questions',
      'Rehearsed sentences orally before writing with clarity',
    ],
    development: [
      'Needed prompting to speak in complete sentences',
      'Hesitated to share ideas without 1:1 encouragement',
      'Interrupted or struggled to wait for a speaking turn',
      'Found it tricky to summarise what a partner had said',
      'Used vague language rather than precise vocabulary',
      'Needed support staying focused on the discussion question',
    ],
  },

  'Reading: Comprehension & Inference': {
    positive: [
      'Retrieved key details independently',
      'Made strong inferences using text clues',
      'Justified answers with direct evidence from the passage',
      'Predicted likely next events thoughtfully from context',
      'Explained unfamiliar word meanings using surrounding clues',
      'Summarised the main events accurately in own words',
    ],
    development: [
      'Needed prompting to find literal evidence',
      'Struggled to infer character feelings or motives',
      'Guessed answers without checking back in the text',
      'Found multi-part comprehension questions difficult to unpack',
      'Missed key vocabulary clues that changed sentence meaning',
      'Confused minor details with the main idea of the passage',
    ],
  },

  'Reading: Phonics & Fluency': {
    positive: [
      'Self-corrected smoothly during aloud reading',
      'Decoded unfamiliar words accurately using phonics chunks',
      'Recognised focus High-Frequency Words rapidly at sight',
      'Read with lively expression and attention to punctuation',
      'Maintained steady pace and tracked lines cleanly',
      'Blended vowel digraphs and split digraphs with growing ease',
    ],
    development: [
      'Skipped tricky vowel digraphs or guessed words from initial letters',
      'Read word-by-word with hesitant pacing',
      'Missed punctuation pauses at full stops and commas',
      'Needed prompting to re-read when a sentence did not make sense',
      'Hesitated on core High-Frequency Words from the current set',
      'Lost place on the line without finger or ruler tracking',
    ],
  },

  'Writing: Composition & Structure': {
    positive: [
      'Used ambitious vocabulary in draft',
      'Sequenced ideas clearly across well-linked paragraphs',
      'Varied sentence openers to keep the reader engaged',
      'Planned key story or report points effectively before drafting',
      'Included vivid descriptive details matched to the audience',
      'Edited draft independently to improve word choice and flow',
    ],
    development: [
      'Repeated simple sentence starters (e.g. "Then...", "And then...")',
      'Needed scaffolding to organise ideas into clear paragraphs',
      'Rushed ending without resolving the main point or story',
      'Relied on basic vocabulary instead of upgrading adjectives and verbs',
      'Found it hard to expand brief ideas into full sentences',
      'Needed support checking that writing matched the task purpose',
    ],
  },

  'Writing: Grammar, Punctuation & Spelling': {
    positive: [
      'Applied capital letters and full stops consistently',
      'Used commas accurately after fronted clauses or in lists',
      'Spelled focus High-Frequency Words accurately in writing',
      'Maintained consistent verb tense throughout the piece',
      'Spotted and corrected punctuation slips during proofreading',
      'Chose correct homophones (e.g. their/there/they’re) accurately',
    ],
    development: [
      'Missed full stops or capital letters without reminder',
      'Comma-spliced or ran sentences together without boundary punctuation',
      'Switched verb tenses inconsistently mid-paragraph',
      'Mixed up common homophones (e.g. to/too/two, where/were)',
      'Needed prompting to apply spelling patterns and suffix rules',
      'Skipped proofreading step before finishing written work',
    ],
  },
};

/**
 * Extended secondary bank rotated in when the teacher clicks "Refresh Lesson Chips"
 * so fresh phrasing is always available offline.
 */
const EXTENDED_STRAND_COMMENTS: Record<LiteracyStrandName, StrandCommentSet> = {
  'Talking & Listening': {
    positive: [
      'Spoke at a clear, audible volume for the whole group',
      'Asked a thoughtful follow-up question during shared reading',
      'Recalled two-step oral instructions accurately',
      'Used "because" to justify an opinion aloud',
    ],
    development: [
      'Needed visual cue cards to stay on topic when speaking',
      'Spoke very quietly and needed encouragement to project voice',
      'Struggled to recall multi-step oral instructions',
      'Gave one-word answers unless prompted to elaborate',
    ],
  },
  'Reading: Comprehension & Inference': {
    positive: [
      'Underlined key words in the question before scanning the text',
      'Compared two characters’ viewpoints thoughtfully',
      'Noticed subtle clues about setting and atmosphere',
      'Checked back carefully to verify a tricky inference',
    ],
    development: [
      'Needed guidance highlighting keywords in the question stem',
      'Answered using background assumptions rather than text clues',
      'Found "why did the author choose this word?" prompts challenging',
      'Needed extra time to locate answers in longer paragraphs',
    ],
  },
  'Reading: Phonics & Fluency': {
    positive: [
      'Broke multi-syllable words into manageable chunks',
      'Used dialogue voices effectively during paired reading',
      'Recognised common prefixes and suffixes smoothly',
      'Read back over tricky phrases to build smooth phrasing',
    ],
    development: [
      'Struggled to break longer multi-syllable words into chunks',
      'Omitted word endings (-ed, -ing, -s) when reading aloud',
      'Confused visually similar HFW words (e.g. was/saw, where/were)',
      'Rushed through text at the expense of accuracy',
    ],
  },
  'Writing: Composition & Structure': {
    positive: [
      'Hooked the reader with an engaging opening sentence',
      'Used time connectives smoothly to guide the reader',
      'Balanced dialogue and action effectively in narrative draft',
      'Responded constructively to partner feedback during editing',
    ],
    development: [
      'Needed sentence stems to get started on the opening paragraph',
      'Jumped between events without clear linking connectives',
      'Included too much dialogue without explaining character actions',
      'Struggled to self-edit without a structured checklist',
    ],
  },
  'Writing: Grammar, Punctuation & Spelling': {
    positive: [
      'Punctuated direct speech accurately with inverted commas',
      'Used apostrophes accurately for contractions or possession',
      'Joined clauses neatly using subordinating conjunctions',
      'Applied target prefix/suffix spelling rule independently',
    ],
    development: [
      'Missed apostrophes in common contractions (e.g. didn’t, can’t)',
      'Needed reminder to place commas after fronted adverbials',
      'Forgot speech marks or new-line layout for dialogue',
      'Reversed tricky silent letters or vowel patterns in target words',
    ],
  },
};

interface TopicChipRule {
  keywords: string[];
  positive: string;
  development: string;
}

const LESSON_TOPIC_RULES: TopicChipRule[] = [
  {
    keywords: ['infer', 'clue', 'motive', 'feeling', 'character'],
    positive: 'Connected character action clues clearly to feelings',
    development: 'Needed modelling to link action clues to character feelings',
  },
  {
    keywords: ['ough', 'vowel', 'digraph', 'phonics', 'blend', 'decode'],
    positive: 'Spotted and blended target vowel patterns accurately',
    development: 'Needed visual cues for tricky vowel patterns in context',
  },
  {
    keywords: ['hfw', 'tricky word', 'first 100', 'second 100', 'third 100', 'sight'],
    positive: 'Recalled target High-Frequency Words quickly in warm-up',
    development: 'Needed extra repetition on target High-Frequency Words',
  },
  {
    keywords: ['fronted', 'adverbial', 'comma', 'clause', 'subordinate'],
    positive: 'Placed commas accurately after fronted clauses and adverbials',
    development: 'Needed reminder to add comma after fronted adverbial/clause',
  },
  {
    keywords: ['paragraph', 'tension', 'suspense', 'opener', 'opening', 'narrative', 'story'],
    positive: 'Built clear story tension using varied sentence lengths',
    development: 'Needed support linking opening sentences into a cohesive paragraph',
  },
  {
    keywords: ['proofread', 'edit', 'check', 'punctuation', 'full stop', 'capital'],
    positive: 'Proofread own work carefully to catch punctuation slips',
    development: 'Missed punctuation errors during independent proofreading',
  },
  {
    keywords: ['dialogue', 'speech', 'quotation', 'quote'],
    positive: 'Used direct text quotations accurately to back up points',
    development: 'Needed help selecting a short, relevant quotation from the text',
  },
  {
    keywords: ['homophone', 'tense', 'apostrophe', 'prefix', 'suffix', 'spelling'],
    positive: 'Applied today’s spelling and grammar rule consistently',
    development: 'Needed guided practice applying today’s spelling/grammar rule',
  },
  {
    keywords: ['fluency', 'phrasing', 'expression', 'pacing', 'aloud', 'band'],
    positive: 'Read target passage aloud with smooth phrasing and expression',
    development: 'Needed echo-reading support to build smooth phrasing',
  },
];

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

/**
 * Returns 6 positive and 6 development quick-comment chips tailored to the
 * active literacy strand(s) and (optionally) the selected day's lesson plan.
 * Incrementing `refreshSeed` rotates through extended chips cleanly offline.
 */
export function getLessonQuickComments(
  strands: LiteracyStrandName[],
  lessonPlan?: LessonPlan | null,
  refreshSeed: number = 0,
): StrandCommentSet {
  const activeStrands: LiteracyStrandName[] =
    strands.length > 0 ? strands : ['Reading: Comprehension & Inference'];

  const topicPositive: string[] = [];
  const topicDevelopment: string[] = [];

  if (lessonPlan) {
    const haystack = `${lessonPlan.title} ${lessonPlan.objective} ${lessonPlan.notes ?? ''}`.toLowerCase();
    for (const rule of LESSON_TOPIC_RULES) {
      if (rule.keywords.some((kw) => haystack.includes(kw))) {
        topicPositive.push(rule.positive);
        topicDevelopment.push(rule.development);
      }
    }
  }

  const basePositive: string[] = [];
  const baseDevelopment: string[] = [];
  const extPositive: string[] = [];
  const extDevelopment: string[] = [];

  for (const strand of activeStrands) {
    const core = STRAND_COMMENT_BANK[strand];
    const ext = EXTENDED_STRAND_COMMENTS[strand];
    if (core) {
      basePositive.push(...core.positive);
      baseDevelopment.push(...core.development);
    }
    if (ext) {
      extPositive.push(...ext.positive);
      extDevelopment.push(...ext.development);
    }
  }

  const fullPositive = dedupeStrings([
    ...topicPositive.slice(0, 2),
    ...basePositive,
    ...extPositive,
  ]);
  const fullDevelopment = dedupeStrings([
    ...topicDevelopment.slice(0, 2),
    ...baseDevelopment,
    ...extDevelopment,
  ]);

  const count = 6;
  const rotate = (pool: string[], seed: number): string[] => {
    if (pool.length <= count) return pool;
    const shift = (seed * 3) % pool.length;
    const rotated = [...pool.slice(shift), ...pool.slice(0, shift)];
    return rotated.slice(0, count);
  };

  return {
    positive: rotate(fullPositive, refreshSeed),
    development: rotate(fullDevelopment, refreshSeed),
  };
}
