// Picture Reveal: [Wikipedia page title (for the photo), answer, kind of thing]
GN.picreveal = [
  ['Big Ben', 'Big Ben', 'Landmark'], ['Christ the Redeemer (statue)', 'Christ the Redeemer', 'Landmark'], ['Grand Canyon', 'Grand Canyon', 'Place'], ['Statue of Liberty', 'Statue of Liberty', 'Landmark'], ['Golden Gate Bridge', 'Golden Gate Bridge', 'Landmark'],
  ['Great Wall of China', 'Great Wall of China', 'Landmark'], ['Taj Mahal', 'Taj Mahal', 'Landmark'], ['Mount Rushmore', 'Mount Rushmore', 'Landmark'],
  ['Colosseum', 'The Colosseum', 'Landmark'], ['Sydney Opera House', 'Sydney Opera House', 'Landmark'], ['Leaning Tower of Pisa', 'Leaning Tower of Pisa', 'Landmark'],
  ['Stonehenge', 'Stonehenge', 'Landmark'], ['Niagara Falls', 'Niagara Falls', 'Place'],
  ['Giant panda', 'Giant panda', 'Animal'], ['Red panda', 'Red panda', 'Animal'], ['Axolotl', 'Axolotl', 'Animal'], ['Flamingo', 'Flamingo', 'Animal'],
  ['Platypus', 'Platypus', 'Animal'], ['Narwhal', 'Narwhal', 'Animal'], ['Capybara', 'Capybara', 'Animal'], ['Peafowl', 'Peacock', 'Animal'],
  ['Chameleon', 'Chameleon', 'Animal'], ['Hedgehog', 'Hedgehog', 'Animal'], ['Jellyfish', 'Jellyfish', 'Animal'],
  ['Pizza', 'Pizza', 'Food'], ['Sushi', 'Sushi', 'Food'], ['Taco', 'Taco', 'Food'], ['Croissant', 'Croissant', 'Food'], ['Pineapple', 'Pineapple', 'Food'],
  ['Pitaya', 'Dragon fruit', 'Food'], ['Cotton candy', 'Cotton candy', 'Food'],
  ["Rubik's Cube", "Rubik's Cube", 'Thing'], ['Lava lamp', 'Lava lamp', 'Thing'], ['Hot air balloon', 'Hot air balloon', 'Thing'], ['Ferris wheel', 'Ferris wheel', 'Thing'],
  ['Space Shuttle', 'Space Shuttle', 'Thing'], ['Roller coaster', 'Roller coaster', 'Thing'], ['Lighthouse', 'Lighthouse', 'Thing'],
  ['Venus flytrap', 'Venus flytrap', 'Nature'], ['Aurora', 'Northern lights', 'Nature'], ['Volcano', 'Volcano', 'Nature'], ['Snowflake', 'Snowflake', 'Nature']
];
GN.howto.picreveal = { rules: ["A photo is hidden under tiles, and the tiles come off one at a time.", "Shout it out (or buzz in on your phone) as soon as you know what it is.", "Take turns, or race: in a race, the first person to get it right scores.", "The host can uncover the whole picture any time with Reveal."], r: [6,10,15], t: [5,8], def: { type: 'rounds', n: 10 }, pl: 8, party: true };
