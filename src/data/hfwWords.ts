import { HfwBand, HighFrequencyWord, WordListName } from '../types/literacy';

export const HFW_BANDS: HfwBand[] = [
  '1–10',
  '11–20',
  '21–30',
  '31–40',
  '41–50',
  '51–60',
  '61–70',
  '71–80',
  '81–90',
  '91–100',
];

/**
 * Returns the 10-word band ("1–10", "11–20", ..., "91–100") for a 0-based
 * index within a 100-word list.
 */
export function getHfwBand(indexInHundred: number): HfwBand {
  const safeIndex = Math.max(0, Math.min(99, Math.floor(indexInHundred)));
  const bandIndex = Math.floor(safeIndex / 10);
  return HFW_BANDS[bandIndex];
}

/**
 * Resolves a word's 10-word band from its explicit band property, its starter
 * ID (e.g. "hfw-1-014"), or its fallback index within a list.
 */
export function resolveHfwBand(
  word: HighFrequencyWord,
  fallbackIndexInList = 0,
): HfwBand {
  if (word.band && (HFW_BANDS as string[]).includes(word.band)) {
    return word.band as HfwBand;
  }
  const match = /^hfw-[123]-(\d{3})$/.exec(word.id);
  if (match) {
    const oneBased = Number.parseInt(match[1], 10);
    if (Number.isFinite(oneBased) && oneBased >= 1) {
      return getHfwBand(oneBased - 1);
    }
  }
  return getHfwBand(fallbackIndexInList);
}

type RawWordTuple = [word: string, trickyPart?: string, exampleSentence?: string];

const FIRST_100_RAW: RawWordTuple[] = [
  // 1–10
  ['the', 'e', 'The library doors open right after morning assembly.'],
  ['and', undefined, 'Grab your pencil and notebook for our warm-up.'],
  ['a', undefined, 'She spotted a robin perched on the playground wall.'],
  ['to', 'o', 'We walked down to the hall for choir practice.'],
  ['said', 'ai', '“Read the next sentence aloud,” said Mr Gallagher.'],
  ['in', undefined, 'Keep your reading log tucked neatly in your folder.'],
  ['he', 'e', 'He checked every full stop before handing in his draft.'],
  ['I', 'I', 'I enjoyed sharing my story opener with my partner.'],
  ['of', 'f', 'A flock of starlings swooped across the sports pitch.'],
  ['it', undefined, 'It was bright and crisp when the school bell rang.'],
  // 11–20
  ['was', 'a', 'The adventure chapter was full of clever clues.'],
  ['you', 'ou', 'Can you hear the steady rhythm in this poem?'],
  ['they', 'ey', 'They worked together to sort the tricky word cards.'],
  ['on', undefined, 'Place the dictionary gently back on the top shelf.'],
  ['she', 'e', 'She underlined the strong verbs in her paragraph.'],
  ['is', 's', 'Reading aloud is a great way to build smooth fluency.'],
  ['for', undefined, 'Thank you for listening so carefully during circle time.'],
  ['at', undefined, 'We met at the reading corner before golden time.'],
  ['his', 's', 'Conor read his character description with clear expression.'],
  ['but', undefined, 'The puzzle looked tricky, but we solved it step by step.'],
  // 21–30
  ['that', undefined, 'That detail tells us how the hero felt in the cave.'],
  ['with', undefined, 'Write your heading neatly with a sharp pencil.'],
  ['all', 'a', 'All of P5 cheered when the class novel finished.'],
  ['we', 'e', 'We practise ten high-frequency words every morning.'],
  ['can', undefined, 'You can check the tricky letters on the smartboard.'],
  ['are', 'are', 'Those autumn leaves are glowing gold beside the gate.'],
  ['up', undefined, 'Look up any unfamiliar word in the classroom glossary.'],
  ['had', undefined, 'Everyone had a favourite riddle from the poetry book.'],
  ['my', 'y', 'My partner gave me a helpful tip about speech marks.'],
  ['her', 'er', 'Niamh finished her book review ahead of break time.'],
  // 31–40
  ['what', 'a', 'What clue helped you infer how the character felt?'],
  ['there', 'ere', 'There is a fresh set of flashcards on your table.'],
  ['out', 'ou', 'Sound out each syllable slowly before blending the word.'],
  ['this', undefined, 'This paragraph introduces the setting clearly.'],
  ['have', 've', 'We have twenty minutes of quiet reading after lunch.'],
  ['went', undefined, 'Our class went on a nature walk along the riverbank.'],
  ['be', 'e', 'Be ready to share one vivid adjective with the group.'],
  ['like', 'i_e', 'Read the dialogue like a storyteller on stage.'],
  ['some', 'o', 'Would you like to share some ideas with your table?'],
  ['so', 'o', 'The rain stopped early, so we read outside on the bench.'],
  // 41–50
  ['not', undefined, 'Do not rush past the comma when reading aloud.'],
  ['then', undefined, 'First plan your beginning, then build the main problem.'],
  ['were', 'ere', 'The birds were singing outside the classroom window.'],
  ['go', 'o', 'Let us go through the first ten words together.'],
  ['little', 'le', 'A little hedgehog curled beneath the leafy hedge.'],
  ['as', 's', 'Read smoothly as your eyes track to the end of the line.'],
  ['no', 'o', 'There was no sound in the corridor during quiet reading.'],
  ['mum', undefined, 'My mum listened to me read two chapters last night.'],
  ['one', 'o', 'Choose one exciting opener to start your story.'],
  ['them', undefined, 'Shuffle the word cards and read them aloud twice.'],
  // 51–60
  ['do', 'o', 'How do you know the character changed their mind?'],
  ['me', 'e', 'Tell me which word felt easiest to spell today.'],
  ['down', 'ow', 'Jot down two predictions before we turn the page.'],
  ['dad', undefined, 'Dad helped me test my tricky spellings after tea.'],
  ['big', undefined, 'A big cheer rose when the relay team crossed the line.'],
  ['when', 'wh', 'Pause gently when you reach a full stop or question mark.'],
  ["it's", "'", "It's time to swap books and read with a new partner."],
  ['see', 'ee', 'Can you see the silent letter tucked inside that word?'],
  ['looked', 'ed', 'She looked closely at the map to find the hidden bridge.'],
  ['very', 'y', 'That was a very clear explanation of your answer.'],
  // 61–70
  ['look', 'oo', 'Look for the tricky part before covering the word.'],
  ["don't", "'", "Don't forget a capital letter at the start of every name."],
  ['come', 'o', 'Please come to the carpet when you finish your draft.'],
  ['will', undefined, 'Today we will focus on reading with lively expression.'],
  ['into', 'o', 'The fox darted into the shadows behind the stone wall.'],
  ['back', 'ck', 'Check back over your sentence to make sure it makes sense.'],
  ['from', undefined, 'Pick a new adventure book from the middle shelf.'],
  ['children', 'dr', 'The children listened eagerly as the mystery unfolded.'],
  ['him', undefined, 'His friend passed him a green highlighter for editing.'],
  ['Mr', 'Mr', 'Mr Bradley praised our neat joined handwriting.'],
  // 71–80
  ['get', undefined, 'Let us get our whiteboards ready for a quick flash drill.'],
  ['just', undefined, 'The bell rang just as we finished the final sentence.'],
  ['now', 'ow', 'Now try using that focus word in a sentence of your own.'],
  ['came', 'a_e', 'A sudden breeze came sweeping across the school yard.'],
  ['oh', 'oh', '“Oh, what a clever twist!” gasped the whole group.'],
  ['about', 'ou', 'Tell your partner what the information text is about.'],
  ['got', undefined, 'Everyone got a sticker for steady reading fluency.'],
  ['their', 'eir', 'The pupils placed their reading folders in the tray.'],
  ['people', 'eo', 'Lots of people visited our school book fair on Friday.'],
  ['your', 'our', 'Read your paragraph aloud to spot any missing words.'],
  // 81–90
  ['put', 'u', 'Put a neat finger space between each word you write.'],
  ['could', 'oul', 'Could you swap “walked” for a livelier verb?'],
  ['house', 'ou', 'The old stone house stood at the edge of the lough.'],
  ['old', 'o', 'An old brass key glinted beneath the dusty floorboards.'],
  ['too', 'oo', 'Try not to read too fast when you reach dialogue.'],
  ['by', 'y', 'The poem was written by a famous Northern Irish poet.'],
  ['day', 'ay', 'Every day we spend five minutes on retrieval practice.'],
  ['made', 'a_e', 'We made a word wall filled with sparkling vocabulary.'],
  ['time', 'i_e', 'Take your time to check your punctuation carefully.'],
  ["I'm", "'", "I'm feeling much more confident reading longer chapters."],
  // 91–100
  ['if', undefined, 'Raise your hand if you spot a fronted adverbial.'],
  ['help', undefined, 'Breaking a word into syllables can help you spell it.'],
  ['Mrs', 'Mrs', 'Mrs McKenna chose a brilliant mystery for story time.'],
  ['called', 'a', 'A friendly collie called Patch bounded across the lane.'],
  ['here', 'ere', 'Here is a helpful hint for our reasoning challenge.'],
  ['off', 'ff', 'The runner sprinted off as soon as the whistle blew.'],
  ['asked', 'ed', 'Ciara asked a thoughtful question about the main character.'],
  ['saw', 'aw', 'We saw two swans gliding calmly across the water.'],
  ['make', 'a_e', 'Strong connectives make your writing flow smoothly.'],
  ['an', undefined, 'Use “an” before a word starting with a vowel sound.'],
];

const SECOND_100_RAW: RawWordTuple[] = [
  // 1–10
  ['water', 'a', 'Clear rainwater splashed down the stone gutter.'],
  ['away', 'ay', 'The mist drifted away as the morning sun climbed.'],
  ['good', 'oo', 'Good readers picture the scene in their minds.'],
  ['want', 'a', 'Which book do you want to borrow for the weekend?'],
  ['over', 'o', 'A bright rainbow arched over the school playing field.'],
  ['how', 'ow', 'Explain how the author builds suspense in paragraph two.'],
  ['did', undefined, 'Did you notice the clue hidden in the first sentence?'],
  ['man', undefined, 'The lighthouse man polished the tall glass lantern.'],
  ['going', 'o', 'We are going to rehearse our paired reading scripts.'],
  ['where', 'ere', 'Do you remember where the hero hid the brass compass?'],
  // 11–20
  ['would', 'oul', 'What would you do if you discovered a secret map?'],
  ['or', 'or', 'Choose a fiction story or a non-fiction fact file.'],
  ['took', 'oo', 'Oisin took careful notes during the science talk.'],
  ['school', 'ch', "St Kieran's Primary School celebrated World Book Day."],
  ['think', 'th', 'Think for ten seconds before turning to your partner.'],
  ['home', 'o_e', 'Remember to bring your reading folder home tonight.'],
  ['who', 'wh', 'Who is telling the story in this opening chapter?'],
  ["didn't", "'", "The tiny boat didn't rock even in the breezy cove."],
  ['ran', undefined, 'The puppy ran joyfully across the damp meadow.'],
  ['know', 'kn', 'I know how to spot the silent “k” at the start.'],
  // 21–30
  ['bear', 'ear', 'A sleepy brown bear ambled past the pine trees.'],
  ["can't", "'", "We can't wait to hear what happens in chapter six."],
  ['again', 'ai', 'Read that tricky line again with smooth expression.'],
  ['cat', undefined, 'The ginger cat curled up beside the warm radiator.'],
  ['long', 'ng', 'Try mixing one long sentence with two crisp short ones.'],
  ['things', 'th', 'List three things you noticed in the illustration.'],
  ['new', 'ew', 'Every Monday we explore five new ambitious words.'],
  ['after', 'a', 'After break, we will edit our persuasive letters.'],
  ['wanted', 'a', 'The explorer wanted to chart the northern coastline.'],
  ['eat', 'ea', 'Squirrels gather acorns to eat during chilly winters.'],
  // 31–40
  ['everyone', 'o', 'Everyone shared one highlight from their reading journal.'],
  ['our', 'our', 'Our literacy group improved its word speed this week.'],
  ['two', 'w', 'Spot the two punctuation mistakes on the board.'],
  ['has', 's', 'Every well-built paragraph has a clear topic sentence.'],
  ['yes', undefined, 'Yes, that conjunction joins the two clauses smoothly.'],
  ['play', 'ay', 'We rehearsed a short play based on a local folk tale.'],
  ['take', 'a_e', 'Take a breath at each full stop as you read aloud.'],
  ['thought', 'ough', 'Maeve thought carefully before explaining her inference.'],
  ['dog', undefined, 'The loyal sheepdog bounded ahead up the grassy hill.'],
  ['well', 'll', 'You blended those tricky vowel sounds really well.'],
  // 41–50
  ['find', 'i', 'Can you find a word that means the same as “brave”?'],
  ['more', 'ore', 'Add one more detail to help the reader picture the storm.'],
  ["I'll", "'", "I'll double-check my spelling list before the quiz."],
  ['round', 'ou', 'We sat in a round circle to share our poems.'],
  ['tree', 'ee', 'An ancient oak tree shaded the corner of the yard.'],
  ['magic', 'g', 'The lantern glowed with a soft magic shimmer.'],
  ['shouted', 'ou', '“Watch out for the tide!” shouted the harbour keeper.'],
  ['us', undefined, 'That example helped us understand the grammar rule.'],
  ['other', 'o', 'Compare this ending with the other story we read.'],
  ['food', 'oo', 'Hedgehogs forage for food once dusk settles in.'],
  // 51–60
  ['fox', undefined, 'A sleek red fox slipped quietly beneath the wooden fence.'],
  ['through', 'ough', 'Golden light poured through the tall library windows.'],
  ['way', 'ay', 'Which way did the footsteps lead across the snow?'],
  ['been', 'ee', 'Our class has been reading myths from Ulster.'],
  ['stop', undefined, 'Remember to place a full stop at the end of the thought.'],
  ['must', undefined, 'A direct speech sentence must include inverted commas.'],
  ['red', undefined, 'Highlight the tricky letters with a red pencil.'],
  ['door', 'oor', 'The heavy oak door creaked open with a whisper.'],
  ['right', 'igh', 'Check whether you chose the right homophone here.'],
  ['sea', 'ea', 'White waves tumbled across the Irish Sea at dawn.'],
  // 61–70
  ['these', 'e_e', 'Read these ten focus words aloud with your partner.'],
  ['began', undefined, 'The rain began to patter softly against the skylight.'],
  ['boy', 'oy', 'The curious boy sketched birds in his pocket notebook.'],
  ['animals', 'i', 'Woodland animals prepare cosy burrows before winter.'],
  ['never', 'er', 'Never give up when a spelling looks unfamiliar at first.'],
  ['next', undefined, 'What do you predict will happen next in the tale?'],
  ['first', 'ir', 'Read the first paragraph again to check the date.'],
  ['work', 'or', 'Proud of your neat work today — keep it up!'],
  ['lots', undefined, 'Our library has lots of exciting graphic novels.'],
  ['need', 'ee', 'You need a comma after a fronted adverbial phrase.'],
  // 71–80
  ["that's", "'", "That's a strong piece of evidence from the text."],
  ['baby', 'a', 'A baby owl blinked down from the mossy branch.'],
  ['fish', 'sh', 'Silver fish darted beneath the arched stone bridge.'],
  ['gave', 'a_e', 'The author gave us two subtle hints about the thief.'],
  ['mouse', 'ou', 'A harvest mouse balanced neatly on a golden stalk.'],
  ['something', 'o', 'Something glinted brightly inside the wooden chest.'],
  ['bed', undefined, 'Reading for ten minutes in bed builds great habits.'],
  ['may', 'ay', 'You may choose a partner to test your word cards.'],
  ['still', 'll', 'The lough looked as still as a silver mirror.'],
  ['found', 'ou', 'We found three powerful verbs in the opening paragraph.'],
  // 81–90
  ['live', 've', 'Otters live quietly along clean, leafy riverbanks.'],
  ['say', 'ay', 'Say the word slowly and clap out every syllable.'],
  ['soon', 'oo', 'Soon the autumn leaves will carpet the pathway.'],
  ['night', 'igh', 'Stars sparkled clearly across the crisp winter night.'],
  ['narrator', 'or', 'The narrator spoke directly to the curious reader.'],
  ['small', 'a', 'Notice how one small word can shift the whole mood.'],
  ['car', 'ar', 'The red car turned smoothly into the school lane.'],
  ["couldn't", 'oul', "She couldn't believe how quickly the chapter flew by."],
  ['three', 'ee', 'Give three clear reasons to back up your opinion.'],
  ['head', 'ea', 'Use a clear heading at the top of your report.'],
  // 91–100
  ['king', 'ng', 'The wise king listened carefully to every messenger.'],
  ['town', 'ow', 'Bunting fluttered cheerfully across the market town.'],
  ["I've", "'", "I've mastered every word in this week's band of ten."],
  ['around', 'ou', 'Look around the room for clues on the literacy display.'],
  ['every', 'er', 'Check every capital letter when you proofread.'],
  ['garden', 'ar', 'Sunflowers towered above the school vegetable garden.'],
  ['fast', 'a', 'Fast reading only helps when you understand the story.'],
  ['only', 'o', 'There was only one narrow footpath through the glen.'],
  ['many', 'a', 'How many syllables can you clap in “different”?'],
  ['laughed', 'augh', 'The whole class laughed at the mischievous limerick.'],
];

const THIRD_100_RAW: RawWordTuple[] = [
  // 1–10
  ["let's", "'", "Let's read the first five words together in chorus."],
  ['much', 'ch', 'Thank you so much for helping tidy the book corner.'],
  ['suddenly', 'ly', 'Suddenly, a gust of wind rattled the window latch.'],
  ['told', 'o', 'Grandad told us a story about giant basalt columns.'],
  ['another', 'o', 'Can you suggest another synonym for “excited”?'],
  ['great', 'ea', 'Great detective work spotting that hidden clue!'],
  ['why', 'wh', 'Explain why the character decided to turn back.'],
  ['cried', 'ie', '“Look at the rainbow!” cried Aoife from the doorway.'],
  ['keep', 'ee', 'Keep your eyes on the punctuation to guide your voice.'],
  ['room', 'oo', 'A hush fell across the room as the poem began.'],
  // 11–20
  ['last', 'a', 'Read the last line twice to hear the gentle rhyme.'],
  ['jumped', 'ed', 'The salmon jumped cleanly over the foaming weir.'],
  ['because', 'au', 'We wore our coats because the breeze turned chilly.'],
  ['even', 'e', 'Even the quietest character showed real courage.'],
  ['am', undefined, 'I am ready to tackle the stretch reasoning prompt.'],
  ['before', 'ore', 'Plan your key points before writing your paragraph.'],
  ['gran', undefined, 'Gran baked warm wheaten bread for Sunday afternoon.'],
  ['clothes', 'oe', 'Warm outdoor clothes kept us cosy on the field trip.'],
  ['tell', 'll', 'Tell your partner the main idea in one clear sentence.'],
  ['key', 'ey', 'Underline the key words inside the comprehension question.'],
  // 21–30
  ['fun', undefined, 'Word-flash relays make spelling practice genuinely fun.'],
  ['place', 'ce', 'Describe this place using sound and colour details.'],
  ['mother', 'o', 'The mother swan guided her cygnets past the reeds.'],
  ['sat', undefined, 'We sat quietly while the guest author read aloud.'],
  ['boat', 'oa', 'A blue wooden boat bobbed gently beside the pier.'],
  ['window', 'ow', 'Raindrops raced down the classroom windowpane.'],
  ['sleep', 'ee', 'A good night’s sleep keeps your mind sharp for reading.'],
  ['feet', 'ee', 'Dry autumn leaves crunched beneath our feet.'],
  ['morning', 'or', 'Every morning begins with a five-minute word warm-up.'],
  ['queen', 'qu', 'The bee queen rested safely inside the warm hive.'],
  // 31–40
  ['each', 'ea', 'Give each character a distinct voice when reading aloud.'],
  ['book', 'oo', 'Which book would you recommend to a friend in P6?'],
  ['its', undefined, 'The robin fluffed its feathers against the frost.'],
  ['green', 'ee', 'Green rolling hills framed the valley beyond school.'],
  ['different', 'er', 'Try opening your next paragraph in a different way.'],
  ['let', undefined, 'Let your partner finish speaking before you reply.'],
  ['girl', 'ir', 'The resourceful girl sketched a clever plan in chalk.'],
  ['which', 'wh', 'Which sentence sounds clearer when read aloud?'],
  ['inside', 'i_e', 'Look inside the word for a smaller word you already know.'],
  ['run', undefined, 'Run your finger under tricky multi-syllable words.'],
  // 41–50
  ['any', 'a', 'Are there any tricky letters we should highlight here?'],
  ['under', 'er', 'Tuck your chair neatly under the desk before break.'],
  ['hat', undefined, 'A woolly hat kept the wind off during yard duty.'],
  ['snow', 'ow', 'Fresh snow dusted the Mourne peaks overnight.'],
  ['air', 'air', 'Cool morning air drifted in through the open skylight.'],
  ['trees', 'ee', 'Tall beech trees lined the quiet country avenue.'],
  ['bad', undefined, 'Swap “bad” for a sharper adjective like “fierce” or “dreary”.'],
  ['tea', 'ea', 'We read a poem about a windy picnic with warm tea.'],
  ['top', undefined, 'Write today’s date neatly at the top of the page.'],
  ['eyes', 'eye', 'Her eyes widened as the secret doorway swung open.'],
  // 51–60
  ['fell', 'll', 'Golden sycamore seeds spun slowly as they fell.'],
  ['friends', 'ie', 'Good friends encourage each other during paired reading.'],
  ['box', undefined, 'Pick a challenge prompt from the literacy starter box.'],
  ['dark', 'ar', 'Dark clouds rolled swiftly over the rugged headland.'],
  ['grandad', undefined, 'Grandad remembered every verse of the old ballad.'],
  ["there's", 'ere', "There's a hidden clue tucked into the final sentence."],
  ['looking', 'oo', 'We are looking for strong evidence to support our idea.'],
  ['end', undefined, 'Leave your reader curious at the end of chapter one.'],
  ['than', undefined, '“Sprinted” paints a livelier picture than “went fast”.'],
  ['best', undefined, 'Choose the best connective to link these two ideas.'],
  // 61–70
  ['better', 'tt', 'Reading your draft aloud helps you spot better phrasing.'],
  ['hot', undefined, 'Steaming hot soup tasted wonderful after the hike.'],
  ['sun', undefined, 'Weak winter sun shimmered over the frosty pitch.'],
  ['across', 'ss', 'A stone footbridge arched cleanly across the stream.'],
  ['gone', 'o', 'By playtime, the thick morning mist had completely gone.'],
  ['hard', 'ar', 'You worked really hard on your tricky spelling band!'],
  ['floppy', 'pp', 'The puppy’s floppy ears bounced as it trotted along.'],
  ['really', 'ea', 'That comparison really helped explain the character’s motive.'],
  ['wind', 'i', 'A whistling wind rattled the tin roof of the shed.'],
  ['wish', 'sh', 'I wish we could read the next chapter right now!'],
  // 71–80
  ['eggs', 'gg', 'Three speckled eggs rested safely inside the mossy nest.'],
  ['once', 'o', 'Read the whole paragraph once before answering questions.'],
  ['please', 'ea', 'Please double-check your commas and full stops.'],
  ['thing', 'th', 'One thing I loved about this story was the twist.'],
  ['stopped', 'pp', 'The storyteller stopped right at the most thrilling moment.'],
  ['ever', 'er', 'Have you ever read a poem that made you chuckle?'],
  ['miss', 'ss', 'Do not miss the subtle clue in the character’s tone.'],
  ['most', 'o', 'Which word in this band needed the most practice?'],
  ['cold', 'o', 'Cold spray misted the harbour wall during the gale.'],
  ['park', 'ar', 'We sketched autumn trees in the local community park.'],
  // 81–90
  ['lived', 've', 'A family of badgers lived quietly beneath the old oak.'],
  ['birds', 'ir', 'Coastal birds wheeled gracefully above the cliffs.'],
  ['duck', 'ck', 'A mallard duck paddled briskly towards the reeds.'],
  ['horse', 'or', 'The chestnut horse trotted steadily down the bridleway.'],
  ['rabbit', 'bb', 'A grey rabbit twitched its nose beside the hedgerow.'],
  ['white', 'wh', 'White chalk letters stood out clearly on the board.'],
  ['coming', 'o', 'Check that you drop the “e” when spelling “coming”.'],
  ["he's", "'", "He's practising words 81 to 90 on the flashcards."],
  ['river', 'er', 'The winding river glittered under the afternoon sun.'],
  ['liked', 'i_e', 'Tell your partner one phrase you really liked today.'],
  // 91–100
  ['giant', 'gi', 'Legends tell of a giant striding across the causeway.'],
  ['looks', 'oo', 'That neat joined script looks ready for display.'],
  ['use', 'u_e', 'Try to use at least two focus words in your story.'],
  ['along', 'a', 'We strolled along the leafy path counting bird calls.'],
  ['plants', 'a', 'Greenhouse plants grew taller beside the sunny glass.'],
  ['dragon', 'a', 'A shimmering dragon curled peacefully atop the crag.'],
  ['pulled', 'u', 'She pulled the woolly scarf tight against the breeze.'],
  ["we're", "'", "We're celebrating our full 300-word literacy milestone!"],
  ['fly', 'y', 'Swallows fly thousands of miles before returning in spring.'],
  ['grow', 'ow', 'Daily practice helps reading confidence grow every week.'],
];

function buildHundredList(
  listNumber: 1 | 2 | 3,
  listName: WordListName,
  rawEntries: RawWordTuple[],
): HighFrequencyWord[] {
  return rawEntries.map(([word, trickyPart, exampleSentence], index) => ({
    id: `hfw-${listNumber}-${String(index + 1).padStart(3, '0')}`,
    word,
    listName,
    band: getHfwBand(index),
    trickyPart,
    exampleSentence,
  }));
}

export const STARTER_HFW_WORDS: HighFrequencyWord[] = [
  ...buildHundredList(1, 'First 100', FIRST_100_RAW),
  ...buildHundredList(2, 'Second 100', SECOND_100_RAW),
  ...buildHundredList(3, 'Third 100', THIRD_100_RAW),
];

export interface WordSegments {
  before: string;
  match: string;
  after: string;
  hasMatch: boolean;
}

/**
 * Safely splits a word into prefix, matched tricky substring, and suffix
 * (case-insensitive) for clean JSX highlighting with zero HTML injection.
 */
export function splitTrickyPart(word: string, trickyPart?: string): WordSegments {
  const cleanWord = word ?? '';
  const cleanTricky = trickyPart?.trim() ?? '';
  if (!cleanTricky) {
    return { before: cleanWord, match: '', after: '', hasMatch: false };
  }
  const index = cleanWord.toLowerCase().indexOf(cleanTricky.toLowerCase());
  if (index === -1) {
    return { before: cleanWord, match: '', after: '', hasMatch: false };
  }
  return {
    before: cleanWord.slice(0, index),
    match: cleanWord.slice(index, index + cleanTricky.length),
    after: cleanWord.slice(index + cleanTricky.length),
    hasMatch: true,
  };
}
