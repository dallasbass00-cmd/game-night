// Part 6: all-around party games (fair for everyone) + rarity
var GN = window.GN = window.GN || {};

// Price Is Right. "Today" prices checked Dec 2026 (US list prices); "back in the day" prices are historical.
GN.prices = [
  { i: 'One Forever stamp (to mail a letter)', a: 0.82, n: 'Went up from 78 cents in July 2026.' },
  { i: 'A Costco hot dog and soda combo', a: 1.50, n: 'Same price since 1985!' },
  { i: 'A big can of Arizona Iced Tea', a: 0.99, n: 'The price printed on the can has been 99 cents for about 30 years.' },
  { i: 'Spotify Premium for one person, per month', a: 12.99, n: 'Went up in early 2026.' },
  { i: 'Netflix Standard plan (no ads), per month', a: 19.99, n: 'Went up in March 2026.' },
  { i: 'A brand-new PS5 with a disc drive', a: 649.99, n: 'Sony raised it in April 2026. It launched at $499.99.' },
  { i: 'A brand-new Nintendo Switch 2', a: 499.99, n: 'Went up from $449.99 in September 2026.' },
  { i: 'A PS5 Pro', a: 899.99, n: 'After the April 2026 price jump.' },
  { i: 'A 30-second commercial during the 2026 Super Bowl', a: 8000000, n: 'About $8 million on average. Some paid $10 million.' },
  { i: 'A 30-second commercial during the FIRST Super Bowl (1967)', a: 37500, n: 'Now it\'s about $8 million.' },
  { i: 'A Forever stamp when they first came out (2007)', a: 0.41, n: 'Now 82 cents.' },
  { i: 'The very first iPhone in 2007 (cheapest model)', a: 499, n: 'The 4GB model. The 8GB was $599.' },
  { i: 'The first iPod in 2001', a: 399, n: '"1,000 songs in your pocket."' },
  { i: 'The original Game Boy in 1989', a: 89.99, n: 'It came with Tetris.' },
  { i: 'The original PlayStation in 1995', a: 299, n: 'Sony announced the price with one word on stage: "$299."' },
  { i: 'The Nintendo Wii in 2006', a: 249.99, n: 'It came with Wii Sports.' },
  { i: 'The original Nintendo Switch in 2017', a: 299.99, n: '' },
  { i: 'The PS5 when it first came out in 2020', a: 499.99, n: 'Now it\'s $649.99.' },
  { i: 'Spotify Premium when it launched in the US (2011), per month', a: 9.99, n: 'Now it\'s $12.99.' },
  { i: 'A bottle of Coca-Cola in 1950', a: 0.05, n: 'Coke stayed a nickel from 1886 all the way to 1959.' },
  { i: 'A ticket to Disneyland on opening day in 1955', a: 1, n: 'Just $1 to get in (rides cost extra back then).' },
  { i: 'A McDonald\'s hamburger in 1948', a: 0.15, n: '15 cents!' },
  { i: 'Apple Vision Pro headset when it came out (2024)', a: 3499, n: '' }
];

// Fact or Cap
GN.factcap = [
  ['Octopuses have three hearts.', true, 'Two pump blood to the gills, one pumps it to the rest of the body.', 'Octopus'],
  ['Honey basically never spoils. Edible honey has been found in ancient Egyptian tombs.', true, '', 'Honey'],
  ['Bananas are berries, but strawberries are not.', true, 'It\'s how scientists define "berry."', 'Banana'],
  ['A group of flamingos is called a flamboyance.', true, '', 'Flamingo'],
  ['Wombat poop is shaped like little cubes.', true, '', 'Wombat'],
  ['Sharks were around before trees.', true, 'Sharks: about 450 million years ago. Trees: about 385 million.', 'Shark'],
  ['Scotland\'s national animal is the unicorn.', true, ''],
  ['The Eiffel Tower gets about 6 inches taller in summer.', true, 'The metal expands in the heat.', 'Eiffel Tower'],
  ['A day on Venus is longer than a year on Venus.', true, 'It spins super slowly.', 'Venus'],
  ['The shortest war in history lasted less than an hour.', true, 'Britain vs Zanzibar, 1896. About 40 minutes.'],
  ['Pineapples take about two years to grow.', true, '', 'Pineapple'],
  ['The guy who invented the Pringles can was buried in one.', true, 'Some of his ashes, anyway.'],
  ['Nintendo started out as a company that made playing cards.', true, 'Back in 1889.'],
  ['Australia is wider than the Moon.', true, 'Australia is about 4,000 km across. The Moon is about 3,500 km.', 'Moon'],
  ['There are more possible chess games than atoms in the observable universe.', true, '', 'Chess'],
  ['The dot over a lowercase i is called a tittle.', true, ''],
  ['Peanuts aren\'t actually nuts.', true, 'They\'re legumes, like beans and peas.', 'Peanut'],
  ['"Twinkle Twinkle Little Star" and the ABC song use the same tune.', true, '"Baa Baa Black Sheep" too.'],
  ['Oxford University is older than the Aztec Empire.', true, 'Oxford was teaching by 1096. The Aztecs founded their capital in 1325.', 'University of Oxford'],
  ['Cleopatra lived closer in time to the Moon landing than to when the Great Pyramid was built.', true, ''],
  ['Goldfish only remember things for 3 seconds.', false, 'They can remember things for months.', 'Goldfish'],
  ['You can see the Great Wall of China from space with your own eyes.', false, 'It\'s way too thin to see.', 'Great Wall of China'],
  ['Bulls get angry when they see the color red.', false, 'They\'re red-green colorblind. It\'s the cape moving that gets them.', 'Cattle'],
  ['Humans only use 10% of their brains.', false, 'You use pretty much all of it.'],
  ['Lightning never strikes the same place twice.', false, 'The Empire State Building gets hit about 20 times a year.', 'Lightning'],
  ['Bats are blind.', false, 'They can see. Many also use echoes to get around.', 'Bat'],
  ['Ostriches bury their heads in the sand when they\'re scared.', false, '', 'Common ostrich'],
  ['Napoleon was way shorter than most men back then.', false, 'He was about average height for his time.'],
  ['Chameleons change color mostly to blend into their background.', false, 'It\'s mostly about mood, temperature, and showing off.', 'Chameleon'],
  ['Cracking your knuckles gives you arthritis.', false, ''],
  ['Mount Everest is the tallest mountain from bottom to top.', false, 'Mauna Kea in Hawaii is taller if you count the part underwater.', 'Mauna Kea'],
  ['A penny dropped off the Empire State Building could kill someone.', false, 'It would just sting.'],
  ['Vikings wore horned helmets in battle.', false, 'That idea came from costumes in the 1800s.'],
  ['The Sahara is the biggest desert on Earth.', false, 'Antarctica is. A desert just means very little rain or snow.', 'Antarctica'],
  ['Shaving makes hair grow back thicker.', false, ''],
  ['Walt Disney\'s body was frozen.', false, 'He was cremated.'],
  ['Einstein failed math in school.', false, 'He was great at math.'],
  ['Dogs sweat mainly through their tongues.', false, 'They sweat a little through their paw pads. Panting cools them off.'],
  ['Toilets flush the opposite way on the other side of the world because of Earth\'s spin.', false, 'The shape of the toilet decides it.', 'Coriolis force'],
  ['A jiffy is a real unit of time.', true, 'Scientists use it for different tiny amounts of time.']
];

GN.riddles = [
  ['What has keys but can\'t open locks?', 'A piano'], ['What gets wetter the more it dries?', 'A towel'], ['What has a neck but no head?', 'A bottle'],
  ['What can travel around the world while staying in a corner?', 'A stamp'], ['What has hands but can\'t clap?', 'A clock'], ['What has to be broken before you can use it?', 'An egg'],
  ['I\'m tall when I\'m young and short when I\'m old. What am I?', 'A candle'], ['What month has 28 days?', 'All of them'], ['What is full of holes but still holds water?', 'A sponge'],
  ['What goes up but never comes down?', 'Your age'], ['What gets bigger the more you take away from it?', 'A hole'], ['What can you catch but not throw?', 'A cold'],
  ['What has one eye but can\'t see?', 'A needle'], ['What has lots of teeth but can\'t bite?', 'A comb'], ['What runs but never walks, and has a mouth but never talks?', 'A river'],
  ['The more of it there is, the less you see. What is it?', 'Darkness'], ['What has a thumb and four fingers but isn\'t alive?', 'A glove'], ['What has words but never speaks?', 'A book'],
  ['What belongs to you, but other people use it way more than you do?', 'Your name'], ['Drop me and I\'ll crack, but smile at me and I\'ll smile back. What am I?', 'A mirror'],
  ['What can you hold in your left hand but never in your right?', 'Your right hand (or elbow)'], ['What has legs but can\'t walk?', 'A table'], ['What building has the most stories?', 'A library'],
  ['What starts with T, ends with T, and has T in it?', 'A teapot'], ['What can fill a whole room but takes up no space?', 'Light'], ['What has a head and a tail but no body?', 'A coin'],
  ['Forward I\'m heavy, but backward I\'m not. What am I?', 'A ton'], ['What kind of band never plays music?', 'A rubber band'],
  ['A man rode into town on Friday, stayed three days, and left on Friday. How?', 'His horse was named Friday'], ['What word is spelled wrong in every dictionary?', '"Wrong"'],
  ['What has four wheels and flies?', 'A garbage truck'], ['What lets you look right through a wall?', 'A window'], ['What has a bottom at the top?', 'Your legs'],
  ['What goes through cities and fields but never moves?', 'A road'], ['What do you throw out when you want to use it, and take in when you\'re done?', 'An anchor']
];

GN.taboo = [
  ['Pizza', ['cheese','slice','pepperoni','Italian']], ['Basketball', ['hoop','dunk','NBA','ball']], ['Christmas', ['Santa','December','presents','tree']],
  ['Roblox', ['game','Robux','blocks','avatar']], ['Netflix', ['stream','shows','movies','app']], ['Beyonce', ['singer','Jay-Z','Queen','Destiny']],
  ['Hospital', ['doctor','nurse','sick','emergency']], ['Birthday', ['cake','party','candles','age']], ['TikTok', ['video','app','dance','scroll']],
  ['Snowman', ['cold','carrot','winter','Frosty']], ['Spider-Man', ['web','Peter','Marvel','hero']], ['McDonald\'s', ['fries','burger','golden','clown']],
  ['Teacher', ['school','class','students','homework']], ['Sleepover', ['night','friends','pajamas','house']], ['Thanksgiving', ['turkey','November','family','eat']],
  ['Pool', ['swim','water','dive','summer']], ['Grandma', ['old','family','mom','cookies']], ['Selfie', ['picture','phone','camera','face']],
  ['Horror movie', ['scary','ghost','blood','scream']], ['Popcorn', ['movie','butter','pop','corn']], ['Superhero', ['cape','powers','save','villain']],
  ['Dentist', ['teeth','floss','cavity','brush']], ['Rollercoaster', ['ride','fast','park','loop']], ['Homework', ['school','teacher','assignment','grade']],
  ['Hot Cheetos', ['spicy','red','chips','fingers']], ['Fortnite', ['game','battle','build','Victory']], ['Shark', ['ocean','teeth','fish','Jaws']],
  ['Uber', ['ride','car','driver','app']], ['Alarm clock', ['wake','morning','ring','snooze']], ['Instagram', ['photos','app','post','followers']],
  ['Moon', ['night','sky','space','stars']], ['Football', ['NFL','Super Bowl','touchdown','ball']], ['Kitchen', ['cook','food','oven','room']],
  ['Wedding', ['bride','marry','ring','dress']], ['Lipstick', ['lips','makeup','red','mouth']], ['Bubble gum', ['chew','blow','pop','sticky']],
  ['Zoo', ['animals','cage','lion','visit']], ['Haircut', ['barber','hair','scissors','short']], ['The Sims', ['game','Plumbob','house','Simlish']],
  ['Ice cream', ['cold','cone','scoop','dessert']], ['Airport', ['plane','fly','gate','luggage']], ['Snapchat', ['app','streak','ghost','filter']],
  ['Dinosaur', ['extinct','T-Rex','Jurassic','old']], ['Mall', ['shop','stores','food court','clothes']], ['Rain', ['water','umbrella','wet','cloud']],
  ['Video game', ['play','controller','console','Xbox']], ['Chef', ['cook','kitchen','food','restaurant']], ['Scooter', ['ride','wheels','electric','kick']],
  ['Baby', ['small','cry','diaper','born']], ['Valentine\'s Day', ['love','February','heart','roses']], ['Halloween', ['costume','candy','October','scary']],
  ['Cat', ['meow','pet','kitten','dog']], ['Library', ['books','quiet','read','borrow']], ['Phone', ['call','text','iPhone','screen']]
];

GN.potato = ['Fast food places','Things in a kitchen','NBA teams','Disney movies','Rappers','Animals at the zoo','Things that are yellow','Pizza toppings','Horror movies','Cereals',
  'Things you pack for a trip','Car brands','Board games','Video game characters','Candy','Body parts','Sports','Countries','US states','Things in a bathroom','Ice cream flavors',
  'Superheroes','Musical instruments','Jobs','Things that fly','Things at the beach','Breakfast foods','Clothes','Things that are round','Netflix shows','Things with wheels','Fruits',
  'Vegetables','Colors','Things that are cold','Apps on a phone','Dog breeds','Words that start with B','Words that rhyme with "cat"','Things in a classroom','Drinks','Famous singers',
  'Cartoon characters','Things in a backyard','Things that are sticky','Roblox games','Shoe brands','Holidays','Things you plug in','Desserts','Things that smell good','Bugs'];

GN.scatt = {
  letters: 'ABCDEFGHIJKLMNOPRSTW'.split(''),
  cats: ['A boy\'s name','A girl\'s name','A food','An animal','A country','A city','A TV show','A movie','A song','A singer or rapper','A sports team','A famous person','Something in a kitchen',
    'Something you wear','A color','A drink','A dessert','A brand','A job','A video game','An app','Something in a school','Something at the beach','A hobby','A body part','A car brand',
    'A fruit or vegetable','Something cold','Something you buy at a mall','A cartoon character','A word ending in -ing','A restaurant','A Disney character','A school subject','Something in a bathroom',
    'A holiday thing','Something with wheels','A board or card game','An insect','A superhero or villain','Something that\'s loud','A breakfast food','Something in your room','A store',
    'A sport','A musical instrument','A nickname','A reason to be late','Something you\'d find in a purse','Something scary']
};

// stuff for What's Missing? (emojis show up fine on the TV)
GN.missing = ['🍕','🍔','🌮','🍩','🍪','🍦','🍉','🍌','🍓','🥕','🌽','🍿','⚽','🏀','🏈','🎮','🎧','📱','💻','📺','🚗','🚲','🛴','✈️','🚀','🏠','🌲','🌵','🌻','🌈',
  '☀️','🌙','⭐','⚡','❄️','🔥','💧','🐶','🐱','🐸','🐵','🦁','🐧','🐢','🦋','🐝','🦈','🐙','👑','🎩','👟','🧢','🕶️','🎁','🎈','🎂','🔑','💡','⏰','📚','✏️','✂️','🎸','🥁','🎤','🧸','🪀','🎲','🧩'];

GN.howto = Object.assign(GN.howto || {}, {
  price: { rules: ["Something shows up on the screen.", "Everyone says (or writes down) what they think it costs.", "Closest WITHOUT going over gets the point.", "Everybody went over? Then the lowest guess wins."], r: [5,8,12], t: [3,5], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  factcap: { rules: ["A fact shows up. Is it true (Fact) or made up (Cap)?", "Take turns: whoever's turn it is taps their answer.", "Race mode: everyone votes, and everybody who's right gets a point."], r: [6,10,15], t: [5,8], def: { type: 'rounds', n: 10 }, pl: 8, party: true },
  potato: { rules: ["A category shows up, like 'Pizza toppings'.", "Pass a phone, pillow, or anything around the room. Say something in the category, then pass it.", "There's a hidden timer. Nobody knows when it'll blow up!", "Whoever is holding it when it blows up gets burned. Everyone else gets +1."], r: [3,5,8], t: [3,5], def: { type: 'rounds', n: 5 }, pl: 4, party: true },
  missing: { rules: ["A bunch of things show up on the TV. Memorize them!", "They disappear, then come back with one thing missing.", "First to name what's missing gets the point.", "It gets harder each round."], r: [4,6,10], t: [3,5], def: { type: 'rounds', n: 6 }, pl: 5, party: true },
  taboo: { rules: ["The screen says whose turn it is. That person gives clues. Everyone else on their side looks away from the TV.", "Get them to say the word without saying any of the banned words.", "Got it = +1, automatically. Said a banned word? Hit Buzz.", "60 seconds per turn."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: true },
  riddles: { rules: ["A riddle shows up.", "Take turns, or race to answer.", "Right answer gets the point."], r: [5,8,12], t: [3,5,8], def: { type: 'rounds', n: 8 }, pl: 6, party: true },
  scatt: { rules: ["You get a letter and 6 categories.", "Everyone writes an answer for each one that starts with that letter. 90 seconds!", "Read your answers out loud.", "You get a point for every answer NOBODY else wrote. Host adds them up."], r: [1,2,3], t: [10,15], def: { type: 'rounds', n: 2 }, pl: 2, party: true }
});

// rarity for everything that gets handed out
GN.rarity = {
  common: { name: 'Common', w: 10, c: '#b8c1cc' },
  uncommon: { name: 'Uncommon', w: 6, c: '#4ade80' },
  rare: { name: 'Rare', w: 2.5, c: '#60a5fa' },
  legendary: { name: 'Legendary', w: .7, c: '#ffcf4a' }
};
GN.pwRarity = { double: 'common', steal: 'common', skip: 'common', shield: 'uncommon', freeze: 'rare' };
GN.evRarity = { double: 'uncommon', lucky: 'common', catchup: 'common', mystery: 'common', robin: 'uncommon', rain: 'uncommon', showdown: 'uncommon', wager: 'uncommon', potato: 'common', swap: 'rare', bonus: 'rare', nothing: 'common', starrain: 'rare', tax: 'uncommon', jackpot: 'legendary' };
