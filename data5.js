// Part 5: how-to-play rules, match lengths, party settings, themed decks, events, awards
var GN = window.GN = window.GN || {};

// r = round options (questions), t = first-to options, def = default end, pl = party length (rounds or 'each'), party = fits a party
GN.howto = {
  connections: { rules: ["Movies pop up one at a time.", "Shout what links them as soon as you know.", "The fewer movies you needed, the more points (5 down to 1).", "Host gives the points to whoever got it first."], r: [3,5,8], t: [5,10,15], def: { type: 'rounds', n: 5 }, pl: 4, party: true },
  grid: { rules: ["16 words hide 4 secret groups of 4.", "Call out a group of 4 and say what connects them.", "Host taps the 4 words and hits Check. Right? You get a point.", "Wrong guesses cost a mistake. Find all 4 groups."], r: [1,2,3], t: [3,5], def: { type: 'rounds', n: 1 }, pl: 1, party: false },
  odd: { rules: ["Four things show up.", "One of them doesn't belong with the others.", "First to name it AND say why gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  squad: { rules: ["You see the main cast of a movie.", "First to name the movie gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  beforeafter: { rules: ["You get clues for two titles that share a word.", "Mash them together on that word (like 'The Lion King of Queens').", "First to say the full mash-up gets the point."], r: [4,6,10], t: [3,5], def: { type: 'rounds', n: 6 }, pl: 5, party: true },
  mashup: { rules: ["You get one made-up plot built from two real movies.", "Name BOTH movies to get the point.", "Host can give half credit by giving the point to nobody... or be nice."], r: [4,6,10], t: [3,5], def: { type: 'rounds', n: 6 }, pl: 5, party: true },
  jeop: { rules: ["Pick a board, then pick a category and a dollar amount.", "The host reads the clue. First to answer gets the money.", "Bigger dollar amounts are harder and worth more.", "One secret clue is a Daily Double worth twice as much."], r: [10,15,25], t: [10,15], def: { type: 'rounds', n: 25 }, pl: 10, party: false, longGame: true },
  nba: { rules: ["Dallas vs Khai'l, head to head.", "Host reads the question. First to answer right gets the point.", "Mixes every era of the NBA, plus NBA 2K questions."], r: [5,10,15], t: [3,5,10], def: { type: 'target', n: 5 }, pl: 6, party: false },
  horror: { rules: ["Klo vs Skie, horror movie showdown.", "Host reads the question. First right answer gets the point.", "Popular horror and artsy horror both show up."], r: [5,10,15], t: [3,5,10], def: { type: 'target', n: 5 }, pl: 6, party: false },
  musicals: { rules: ["Broadway and Disney Channel musical questions.", "First right answer gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: false },
  country: { rules: ["Skie's solo country challenge.", "Skie answers first. If she misses, anyone can steal it.", "See how many Skie can get."], r: [5,8,12], t: [5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: false },
  sims: { rules: ["Questions about The Sims.", "First right answer gets the point. Sul sul!"], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  more: { rules: ["Two choices show up.", "Everyone picks which one is bigger, older, taller, or more.", "Host gives a point to everyone who got it right."], r: [6,10,15], t: [5,8], def: { type: 'rounds', n: 10 }, pl: 7, party: true },
  numbers: { rules: ["A question with a number for an answer.", "Everyone says their guess out loud.", "Closest guess gets the point. Exact? Host can give 2."], r: [4,6,10], t: [3,5], def: { type: 'rounds', n: 6 }, pl: 5, party: true },
  song: { rules: ["The host plays a song from the remote (Apple Music button).", "Race to name the song, or the artist, depending on the mode.", "Modes: Name it, Name the artist, 3-second intro, or Hum it.", "First right answer gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  whose: { rules: ["The host plays a song from someone's real playlist.", "Guess whose playlist it came from: Dallas, Klo, Skie, or Khai'l.", "Some songs are on more than one playlist. Name them all for the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  rating: { rules: ["A movie and a score show up.", "Guess if that rating came from Klo's movie list or Skie's.", "Some rounds ask who rated a movie higher.", "Everyone who guesses right gets a point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  emoji: { rules: ["A movie, song, show, or game is spelled out in emojis.", "First to decode it gets the point."], r: [6,10,15], t: [5,8], def: { type: 'rounds', n: 10 }, pl: 7, party: true },
  badplot: { rules: ["The worst possible summary of a movie or show.", "First to name it gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  neverseen: { rules: ["Anime and video game questions for people who know nothing about them.", "Some are real-or-fake, some are 'name the game', some are hero-or-villain.", "Guess anyway! First right answer gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  roblox: { rules: ["A Roblox game name shows up.", "Is it a real popular game, or did we make it up?", "Everyone who guesses right gets a point."], r: [6,10,15], t: [5,8], def: { type: 'rounds', n: 10 }, pl: 7, party: true },
  headsup: { rules: ["The screen says whose turn it is. That person sits with their back to the TV.", "Everyone else gives clues without saying the word.", "Tap Got it or Pass. 60 seconds per turn.", "Every Got it is +1 for whoever's turn it is, automatically."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: true },
  charades: { rules: ["The screen says whose turn it is. That person holds PEEK to see a song title.", "Act it out with no talking. Everyone else guesses.", "60 seconds per turn. Every Got it is +1 for the actor, automatically."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: true },
  liar: { rules: ["A weird true fact shows up with a blank.", "Everyone secretly writes a FAKE answer that sounds real (60 seconds).", "The host reads all the fakes plus the real answer, mixed up.", "Everyone votes. Fool someone: +1. Pick the real answer: +2."], r: [3,4,6], t: [5,8], def: { type: 'rounds', n: 4 }, pl: 3, party: true },
  twotruths: { rules: ["The person in the hot seat gets a topic.", "They say two true things and one lie about it.", "Everyone else votes on which one is the lie.", "Fooled everyone? Tap the button for +2. Anyone who caught the lie gets +1 from the host."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: true },
  feud: { rules: ["First, everyone takes the family survey on the laptop (no peeking).", "Then pick a question and guess what the family said.", "Answers that more people gave are worth more.", "Three wrong guesses and the other side can steal."], r: [2,3,5], t: [10,20], def: { type: 'rounds', n: 3 }, pl: 2, party: true, needsSurvey: true },
  whoknows: { rules: ["One person is in the hot seat.", "Everyone guesses how the hot seat would answer the question.", "The hot seat writes the real answer secretly, then reveals.", "Closest guess gets the point. Everyone takes a turn."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: true },
  mostlikely: { rules: ["A 'most likely to' card shows up.", "Hit 3, 2, 1, POINT and everyone points at someone.", "No real winner here, it's for laughs. Host can give points for the best arguments."], r: [5,10,20], t: [5], def: { type: 'none', n: 0 }, pl: 8, party: false },
  wyr: { rules: ["A Would You Rather or a Hot Take shows up.", "Everyone picks a side and defends it.", "No real winner. Host can give points for the best (or loudest) argument."], r: [5,10,20], t: [5], def: { type: 'none', n: 0 }, pl: 8, party: false },
  rank: { rules: ["Everyone ranks the same 5 things from best to worst.", "Take turns on the laptop while everyone else looks away.", "The game builds the family's average ranking.", "Closest to the family gets 2 points, second closest gets 1. The game adds them for you."], r: [1,2,3], t: [3,5], def: { type: 'rounds', n: 1 }, pl: 1, party: true },
  bracket: { rules: ["8 picks go head to head, March Madness style.", "Everybody votes out loud on each matchup.", "Tap the winner until one is left. It's for bragging rights."], r: [1,2,3], t: [3], def: { type: 'rounds', n: 1 }, pl: 1, party: false },
  karaoke: { rules: ["One person presents a slideshow they've never seen before.", "They have to explain each slide like they made it.", "At the end, the room decides: Great job +2, Okay +1, or nothing."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: false },
  grudge: { rules: ["Skie vs Khai'l. Settle it once and for all.", "Quick questions from all over the hub.", "First to 3 wins the Grudge Match."], def: { type: 'grudge', n: 3 }, pl: 3, party: false }
};

GN.decks = [
  { id: 'random', name: 'Totally Random', blurb: 'Any party game can show up' },
  { id: 'music', name: 'Music Night', blurb: 'Songs and your real playlists', games: ['song','whose','charades','liar','emoji'] },
  { id: 'movie', name: 'Movie Night', blurb: 'Movies, movies, movies', games: ['connections','squad','mashup','beforeafter','badplot','rating','emoji'] },
  { id: 'trivia', name: 'Trivia Night', blurb: 'Big brains only', games: ['sims','more','numbers','odd','neverseen','roblox','factcap','riddles','speed'] },
  { id: 'family', name: 'Family Night', blurb: 'All about you guys', games: ['whoknows','twotruths','rank','feud','whose','rating','liar'] },
  { id: 'allround', name: 'All-Around', blurb: 'Fair for everybody, no special knowledge', games: ['price','factcap','picreveal','speed','potato','missing','taboo','riddles','scatt','more','numbers'] },
  { id: 'phoneparty', name: 'Phone Party', blurb: 'Everyone on their phones', games: ['quip','drawg','imposter','meter','liar','factcap','price','rank','picreveal'] },
  { id: 'chaos', name: 'Chaos Mix', blurb: 'Everything, including bluffing and acting', games: ['liar','twotruths','headsup','charades','whoknows','rank','emoji','numbers','potato','taboo','picreveal'] },
  { id: 'pick', name: 'Pick My Own', blurb: 'Build your lineup game by game' }
];

GN.partyEvents = [
  { id: 'double', name: 'Double Stars!', blurb: 'The next game is worth DOUBLE stars.', w: 10 },
  { id: 'lucky', name: 'Lucky Spin', blurb: 'The wheel picks someone to get a prize.', w: 10 },
  { id: 'catchup', name: 'Catch-Up Boost', blurb: 'Last place gets a free power-up.', w: 8 },
  { id: 'mystery', name: 'Mystery Box', blurb: 'Someone opens a mystery box. Could be great. Could be a sock.', w: 10 },
  { id: 'robin', name: 'Robin Hood', blurb: 'First place has to give one star to last place.', w: 7 },
  { id: 'rain', name: 'Power-Up Rain', blurb: 'Everyone gets a random power-up!', w: 8 },
  { id: 'showdown', name: 'Showdown', blurb: 'The top two go head to head for a star.', w: 8 },
  { id: 'wager', name: 'Wager', blurb: 'Bet a star on who wins the next game.', w: 7 },
  { id: 'potato', name: 'Ticking Bomb', blurb: 'Someone is holding the bomb. Come in last next game and lose a star.', w: 7 },
  { id: 'swap', name: 'STAR SWAP', blurb: 'Two random players swap ALL their stars.', w: 3 },
  { id: 'bonus', name: 'Surprise Bonus Game', blurb: 'An extra game just got added to the party!', w: 5 },
  { id: 'nothing', name: 'Nothing Happens', blurb: 'Phew. Or... was that worse?', w: 8 }
];

GN.powerups = {
  double: { name: 'Double', short: '2x', desc: 'Double your points on this question' },
  steal: { name: 'Steal', short: 'STEAL', desc: 'If anyone else scores on this question, you get the points' },
  skip: { name: 'Skip', short: 'SKIP', desc: 'Throw out this question' },
  shield: { name: 'Shield', short: 'SHIELD', desc: 'Blocks any Steal on this question' },
  freeze: { name: 'Freeze', short: 'FREEZE', desc: 'Pick someone who can\'t score on this question' }
};

GN.jingles = [
  { name: 'Fanfare', n: [523,659,784,1047] },
  { name: 'Arcade', n: [659,784,988,1319,988,1319] },
  { name: 'Bounce', n: [392,523,392,659,784] },
  { name: 'Victory Lap', n: [523,523,784,784,880,1047] },
  { name: 'Smooth', n: [440,554,659,880] },
  { name: 'Boss Level', n: [196,262,330,392,523,659] }
];

GN.iconChoices = ['crown','popcorn','hat','ball','mic','star','ghost','pizza','rocket','cat','llama','toaster','money','trophy','plumbob','skull','note','face','cube','swords','dice','eye','reel','mask','nose','board','slides','wheel','card','act','podium','scale','grid','three','point','rank','bracket','tv','phone'];
GN.colorChoices = ['#ff4040','#ff6b2c','#fb923c','#ffb300','#ffc531','#fde047','#a3e635','#4ade80','#19c37d','#0f766e','#2ee6d6','#22d3ee','#4ad7ff','#3b82f6','#2563eb','#6366f1','#8a5cff','#a855f7','#c084fc','#e879f9','#f472b6','#ff5fa2','#e11d48','#9f1239','#78350f','#a16207','#94a3b8','#64748b','#ffffff','#e5e7eb','#1f2937','#000000','#bef264','#5eead4','#fda4af','#fcd34d'];
GN.emojiChoices = ['😎','🤠','🥶','😈','👻','🤖','👽','🤡','💀','🎃','🦁','🐯','🐻','🐼','🐨','🐸','🐵','🦊','🐶','🐱','🦄','🐲','🦈','🐙','🦋','🐝','🔥','⚡','🌈','⭐','🌙','☀️','👑','💎','🏀','🎮','🎧','🎤','🎬','🍕','🍩','🌮','🍓','🥑','🧃','🛹','🛴','🚀','💸','🧠','👀','💅','🫶','✌️','🙃','🤓','🥳','😤','🤫','🫡'];
