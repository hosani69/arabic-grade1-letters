// Grade 1 Arabic alphabet content.
// Each letter: id, char, name (with harakat), en (transliteration), and three example
// words: the letter at the start (i), in the middle (m) and at the end (f) of the word.
// pos = index (in letters, harakat ignored) of the letter to highlight.
export const LETTERS = [
  { id: 'alif', c: 'ا', name: 'أَلِف', en: 'Alif',
    w: { i: ['أَرْنَب', 'Rabbit', '🐇'], m: ['بَاب', 'Door', '🚪'], f: ['عَصَا', 'Stick', '🦯'] } },
  { id: 'ba', c: 'ب', name: 'بَاء', en: 'Baa',
    w: { i: ['بَطَّة', 'Duck', '🦆'], m: ['جُبْن', 'Cheese', '🧀'], f: ['عِنَب', 'Grapes', '🍇'] } },
  { id: 'ta', c: 'ت', name: 'تَاء', en: 'Taa',
    w: { i: ['تُفَّاح', 'Apples', '🍎'], m: ['كِتَاب', 'Book', '📖'], f: ['بَيْت', 'House', '🏠'] } },
  { id: 'tha', c: 'ث', name: 'ثَاء', en: 'Thaa',
    w: { i: ['ثَعْلَب', 'Fox', '🦊'], m: ['كُمَّثْرَى', 'Pear', '🍐'], f: ['مُثَلَّث', 'Triangle', '🔺'] } },
  { id: 'jim', c: 'ج', name: 'جِيم', en: 'Jeem',
    w: { i: ['جَمَل', 'Camel', '🐪'], m: ['دَجَاجَة', 'Hen', '🐔'], f: ['ثَلْج', 'Snow', '❄️'] } },
  { id: 'ha', c: 'ح', name: 'حَاء', en: 'Haa',
    w: { i: ['حِصَان', 'Horse', '🐴'], m: ['بَحْر', 'Sea', '🌊'], f: ['مِلْح', 'Salt', '🧂'] } },
  { id: 'kha', c: 'خ', name: 'خَاء', en: 'Khaa',
    w: { i: ['خَرُوف', 'Sheep', '🐑'], m: ['نَخْلَة', 'Palm tree', '🌴'], f: ['بَطِّيخ', 'Watermelon', '🍉'] } },
  { id: 'dal', c: 'د', name: 'دَال', en: 'Daal',
    w: { i: ['دُبّ', 'Bear', '🐻'], m: ['وَرْدَة', 'Rose', '🌹'], f: ['أَسَد', 'Lion', '🦁'] } },
  { id: 'dhal', c: 'ذ', name: 'ذَال', en: 'Dhaal',
    w: { i: ['ذُرَة', 'Corn', '🌽'], m: ['نَافِذَة', 'Window', '🪟'], f: ['تِلْمِيذ', 'Pupil', '🧒'] } },
  { id: 'ra', c: 'ر', name: 'رَاء', en: 'Raa',
    w: { i: ['رِيشَة', 'Feather', '🪶'], m: ['شَجَرَة', 'Tree', '🌳'], f: ['قَمَر', 'Moon', '🌙'] } },
  { id: 'zay', c: 'ز', name: 'زَاي', en: 'Zaay',
    w: { i: ['زَرَافَة', 'Giraffe', '🦒'], m: ['مَوْزَة', 'Banana', '🍌'], f: ['خُبْز', 'Bread', '🍞'] } },
  { id: 'sin', c: 'س', name: 'سِين', en: 'Seen',
    w: { i: ['سَمَكَة', 'Fish', '🐟'], m: ['مَسْجِد', 'Mosque', '🕌'], f: ['شَمْس', 'Sun', '☀️'] } },
  { id: 'shin', c: 'ش', name: 'شِين', en: 'Sheen',
    w: { i: ['شَمْس', 'Sun', '☀️'], m: ['فَرَاشَة', 'Butterfly', '🦋'], f: ['عُشّ', 'Nest', '🪺'] } },
  { id: 'sad', c: 'ص', name: 'صَاد', en: 'Saad',
    w: { i: ['صَقْر', 'Falcon', '🦅'], m: ['عُصْفُور', 'Sparrow', '🐦'], f: ['قَمِيص', 'Shirt', '👕'] } },
  { id: 'dad', c: 'ض', name: 'ضَاد', en: 'Daad',
    w: { i: ['ضِفْدَع', 'Frog', '🐸'], m: ['بَيْضَة', 'Egg', '🥚'], f: ['أَرْض', 'Earth', '🌍'] } },
  { id: 'tah', c: 'ط', name: 'طَاء', en: 'Taa (heavy)',
    w: { i: ['طَائِرَة', 'Plane', '✈️'], m: ['بَطَّة', 'Duck', '🦆'], f: ['قِطّ', 'Cat', '🐱'] } },
  { id: 'zah', c: 'ظ', name: 'ظَاء', en: 'Dhaa (heavy)',
    w: { i: ['ظَرْف', 'Envelope', '✉️'], m: ['نَظَّارَة', 'Glasses', '👓'], f: ['حَظّ', 'Luck', '🍀'] } },
  { id: 'ain', c: 'ع', name: 'عَيْن', en: 'Ayn',
    w: { i: ['عِنَب', 'Grapes', '🍇'], m: ['مِلْعَقَة', 'Spoon', '🥄'], f: ['ضِفْدَع', 'Frog', '🐸'] } },
  { id: 'ghain', c: 'غ', name: 'غَيْن', en: 'Ghayn',
    w: { i: ['غَزَال', 'Gazelle', '🦌'], m: ['بَبَّغَاء', 'Parrot', '🦜'], f: ['دِمَاغ', 'Brain', '🧠'] } },
  { id: 'fa', c: 'ف', name: 'فَاء', en: 'Faa',
    w: { i: ['فِيل', 'Elephant', '🐘'], m: ['سَفِينَة', 'Ship', '🚢'], f: ['خَرُوف', 'Sheep', '🐑'] } },
  { id: 'qaf', c: 'ق', name: 'قَاف', en: 'Qaaf',
    w: { i: ['قَمَر', 'Moon', '🌙'], m: ['بَقَرَة', 'Cow', '🐄'], f: ['صُنْدُوق', 'Box', '📦'] } },
  { id: 'kaf', c: 'ك', name: 'كَاف', en: 'Kaaf',
    w: { i: ['كِتَاب', 'Book', '📖'], m: ['سَمَكَة', 'Fish', '🐟'], f: ['دِيك', 'Rooster', '🐓'] } },
  { id: 'lam', c: 'ل', name: 'لَام', en: 'Laam',
    w: { i: ['لَيْمُون', 'Lemon', '🍋'], m: ['قَلَم', 'Pencil', '✏️'], f: ['جَمَل', 'Camel', '🐪'] } },
  { id: 'mim', c: 'م', name: 'مِيم', en: 'Meem',
    w: { i: ['مَوْز', 'Bananas', '🍌'], m: ['نَمْلَة', 'Ant', '🐜'], f: ['قَلَم', 'Pencil', '✏️'] } },
  { id: 'nun', c: 'ن', name: 'نُون', en: 'Noon',
    w: { i: ['نَحْلَة', 'Bee', '🐝'], m: ['عَنْكَبُوت', 'Spider', '🕷️'], f: ['لَيْمُون', 'Lemon', '🍋'] } },
  { id: 'ha2', c: 'ه', name: 'هَاء', en: 'Haa (soft)',
    w: { i: ['هَدِيَّة', 'Gift', '🎁'], m: ['نَهْر', 'River', '🏞️'], f: ['وَجْه', 'Face', '🙂'] } },
  { id: 'waw', c: 'و', name: 'وَاو', en: 'Waaw',
    w: { i: ['وَرْدَة', 'Rose', '🌹'], m: ['حُوت', 'Whale', '🐋'], f: ['دَلْو', 'Bucket', '🪣'] } },
  { id: 'ya', c: 'ي', name: 'يَاء', en: 'Yaa',
    w: { i: ['يَد', 'Hand', '✋'], m: ['فِيل', 'Elephant', '🐘'], f: ['كُرْسِيّ', 'Chair', '🪑'] } },
];

// Letters that join only to the letter before them (never to the next one).
export const RIGHT_JOIN_ONLY = new Set('اأإآدذرزوؤةء'.split(''));
export const NON_JOINING = new Set(['ء']);
const HARAKAT = /[ً-ٰٟ]/;

// Split a word into clusters: base letter + its harakat.
export function clusters(word) {
  const out = [];
  for (const ch of word) {
    if (HARAKAT.test(ch) && out.length) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

const norm = (ch) => ({ 'أ': 'ا', 'إ': 'ا', 'آ': 'ا' }[ch] || ch);

// Index of the letter to highlight for a given position.
export function findPos(word, letter, where) {
  const cl = clusters(word).map((c) => norm(c[0]));
  if (where === 'i') return 0;
  if (where === 'f') return cl.length - 1;
  for (let k = 1; k < cl.length - 1; k++) if (cl[k] === letter) return k;
  return -1;
}

// All unique words, with a stable audio id.
export function allWords() {
  const map = new Map();
  for (const L of LETTERS) {
    for (const k of ['i', 'm', 'f']) {
      const [ar, en, pic] = L.w[k];
      if (!map.has(ar)) map.set(ar, { ar, en, pic, id: 'w' + map.size });
    }
  }
  return [...map.values()];
}
