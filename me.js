// Your details. Save this file while `npm start` is running and the preview redraws itself.
export const ME = {
  // Which file in looks/ your README wears: 'cybercore', 'popups' or 'whimsy'.
  look: 'cybercore',

  login: 'cerenozbakir',
  first: 'Ceren', last: 'Özbakır',
  role: 'Multilingual NLP & LLMs',
  degree: 'MSc NLP',
  place: 'Universität Trier',
  chips: ['LLMs', 'RAG', 'Turkish', 'German'],
  // One phrase in three languages. The number says which pieces mean the same thing.
  words: [
    ['TR', [['ev', 0], ['ler', 1], ['imiz', 2], ['den', 3]]],
    ['EN', [['from', 3], ['our', 2], ['house', 0], ['s', 1]]],
    ['DE', [['aus', 3], ['unseren', 2], ['Häus', 0], ['ern', 1]]],
  ],
  // Projects come from GitHub: every public repo with a description gets a card, newest first.
  // List one here to put it at the top, or to choose its `status`, `art` or `text` yourself.
  // art: scales, moon, feather, letter, stars, chart, wave or code.
  // A 'planned' project has no repo yet. Once a public repo with that name exists, its card links there.
  projects: [
    { id: 'eu-lex-rag', art: 'scales', status: 'benchmarking' },
    { id: 'turkish-llm-qlora', art: 'moon', status: 'first run done' },
    { id: 'turkish-redif', art: 'feather', status: 'in progress' },
    { id: 'doc-extraction', art: 'letter', status: 'planned', text: 'Structured information extraction from German business documents with LLMs' },
  ],
  // Repos that should never get a card.
  hide: ['readme-dressup'],
};
