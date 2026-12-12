// Picture Reveal: [photo (Wikipedia page title, or a direct image link), answer, kind of thing, who it's for]
// Who it's for: D Dallas, K Klo, S Skie, H Khai'l, M Mom. "Everything" plays all of them.
const FW = 'https://static.wikia.nocookie.net/'; // fan wiki pictures (Fandom)
GN.picreveal = [
  // ---- general (everyone, and Mom's pack)
  ['Big Ben', 'Big Ben', 'Landmark', 'M'], ['Christ the Redeemer (statue)', 'Christ the Redeemer', 'Landmark', 'M'], ['Grand Canyon', 'Grand Canyon', 'Place', 'M'],
  ['Statue of Liberty', 'Statue of Liberty', 'Landmark', 'M'], ['Golden Gate Bridge', 'Golden Gate Bridge', 'Landmark', 'M'],
  ['Great Wall of China', 'Great Wall of China', 'Landmark', 'M'], ['Taj Mahal', 'Taj Mahal', 'Landmark', 'M'], ['Mount Rushmore', 'Mount Rushmore', 'Landmark', 'M'],
  ['Colosseum', 'The Colosseum', 'Landmark', 'M'], ['Sydney Opera House', 'Sydney Opera House', 'Landmark', 'M'], ['Leaning Tower of Pisa', 'Leaning Tower of Pisa', 'Landmark', 'M'],
  ['Stonehenge', 'Stonehenge', 'Landmark', ''], ['Niagara Falls', 'Niagara Falls', 'Place', 'M'],
  ['Giant panda', 'Giant panda', 'Animal', 'M'], ['Red panda', 'Red panda', 'Animal', 'S'], ['Axolotl', 'Axolotl', 'Animal', 'S'], ['Flamingo', 'Flamingo', 'Animal', 'M'],
  ['Platypus', 'Platypus', 'Animal', ''], ['Narwhal', 'Narwhal', 'Animal', ''], ['Capybara', 'Capybara', 'Animal', 'S'], ['Peafowl', 'Peacock', 'Animal', 'M'],
  ['Chameleon', 'Chameleon', 'Animal', ''], ['Hedgehog', 'Hedgehog', 'Animal', ''], ['Jellyfish', 'Jellyfish', 'Animal', ''],
  ['Pizza', 'Pizza', 'Food', 'H'], ['Sushi', 'Sushi', 'Food', 'D'], ['Taco', 'Taco', 'Food', ''], ['Croissant', 'Croissant', 'Food', 'M'], ['Pineapple', 'Pineapple', 'Food', ''],
  ['Pitaya', 'Dragon fruit', 'Food', ''], ['Cotton candy', 'Cotton candy', 'Food', 'S'],
  ["Rubik's Cube", "Rubik's Cube", 'Thing', 'D'], ['Lava lamp', 'Lava lamp', 'Thing', ''], ['Hot air balloon', 'Hot air balloon', 'Thing', 'M'], ['Ferris wheel', 'Ferris wheel', 'Thing', ''],
  ['Space Shuttle', 'Space Shuttle', 'Thing', 'D'], ['Roller coaster', 'Roller coaster', 'Thing', 'H'], ['Lighthouse', 'Lighthouse', 'Thing', 'M'],
  ['Venus flytrap', 'Venus flytrap', 'Nature', ''], ['Aurora', 'Northern lights', 'Nature', 'M'], ['Volcano', 'Volcano', 'Nature', ''], ['Snowflake', 'Snowflake', 'Nature', ''],
  ['Coffee', 'Coffee', 'Food', 'M'], ['Common sunflower', 'Sunflower', 'Nature', 'M'], ['Tea', 'Tea', 'Food', 'M'], ['Beach', 'Beach', 'Place', 'M'], ['Rose', 'Rose', 'Nature', 'MS'],
  ['Tulip', 'Tulip', 'Nature', 'MS'], ['Cupcake', 'Cupcake', 'Food', 'MS'], ['Candle', 'Candle', 'Thing', 'MK'], ['Pumpkin', 'Pumpkin', 'Food', 'M'], ['Chandelier', 'Chandelier', 'Thing', 'MK'],
  // ---- Dallas: anime, tech, basketball, Twitch
  ['Ramen', 'Ramen', 'Food', 'D'], ['Torii', 'Torii gate', 'Japan', 'D'], ['Mount Fuji', 'Mount Fuji', 'Japan', 'D'], ['Cherry blossom', 'Cherry blossoms', 'Japan', 'DS'],
  ['Katana', 'Katana', 'Japan', 'D'], ['Akihabara', 'Akihabara', 'Japan', 'D'], ['Onigiri', 'Onigiri (rice ball)', 'Food', 'D'],
  ['Graphics card', 'Graphics card', 'Tech', 'D'], ['Smartphone', 'Smartphone', 'Tech', 'D'], ['Printed circuit board', 'Circuit board', 'Tech', 'D'],
  ['Unmanned aerial vehicle', 'Drone', 'Tech', 'D'], ['Webcam', 'Webcam', 'Streaming', 'D'], ['Game controller', 'Game controller', 'Gaming', 'DH'], ['Microphone', 'Microphone', 'Streaming', 'DS'],
  ['PlayStation 5', 'PlayStation 5', 'Gaming', 'DH'], [FW + 'twitch/images/0/0b/TwitchLogo.webp/revision/latest/scale-to-width-down/960', 'Twitch', 'Streaming', 'D'],
  ['Backboard (basketball)', 'Basketball backboard', 'Basketball', 'DH'], ['Basketball court', 'Basketball court', 'Basketball', 'DH'],
  // ---- Klo: Sims, The Vampire Diaries, Riverdale, horror movies, ASMR, Roblox
  [FW + 'sims/images/2/2e/Grim_2025_Update_Headshot.png/revision/latest', 'The Grim Reaper (The Sims)', 'The Sims', 'K'], ['Dollhouse', 'Dollhouse', 'Thing', 'K'],
  [FW + 'vampirediaries/images/1/11/Mystic_Falls_0.png/revision/latest/scale-to-width-down/960', 'Mystic Falls', 'The Vampire Diaries', 'K'],
  [FW + 'vampirediaries/images/4/4a/Glenridge_Hall.jpg/revision/latest/scale-to-width-down/960', 'The Salvatore Boarding House', 'The Vampire Diaries', 'K'],
  [FW + "riverdalearchie/images/4/42/RD-Caps-3x13-Requiem-for-a-Welterweight-23-Pop%27s-Shoppe.jpg/revision/latest/scale-to-width-down/960", "Pop's Chock'lit Shoppe", 'Riverdale', 'K'],
  [FW + 'riverdalearchie/images/e/e4/RD-Caps-3x05-The-Great-Escape-17-Riverdale-High.jpg/revision/latest/scale-to-width-down/960', 'Riverdale High', 'Riverdale', 'K'],
  ['Vampire bat', 'Vampire bat', 'Spooky', 'K'], ["Jack-o'-lantern", "Jack-o'-lantern", 'Spooky', 'KM'], ['Ouija', 'Ouija board', 'Spooky', 'K'], ['Gargoyle', 'Gargoyle', 'Spooky', 'K'],
  ['Cemetery', 'Cemetery', 'Spooky', 'K'], ['Common raven', 'Raven', 'Spooky', 'K'], ['Jukebox', 'Jukebox', 'Diner', 'K'], ['Milkshake', 'Milkshake', 'Diner', 'KH'], ['Diner', 'Diner', 'Place', 'K'],
  ['Slime (toy)', 'Slime', 'ASMR', 'KS'], ['Bubble wrap', 'Bubble wrap', 'ASMR', 'K'],
  [FW + 'roblox/images/1/1e/2009_avatars.png/revision/latest', 'Roblox noobs', 'Roblox', 'KS'],
  // ---- Skie: Roblox, Chappell Roan, music, crocheting
  ['Cowboy hat', 'Cowboy hat', 'Style', 'S'], ['Glitter', 'Glitter', 'Style', 'S'], ['Piano', 'Piano', 'Music', 'S'], ['Headphones', 'Headphones', 'Music', 'SD'],
  ['Phonograph record', 'Vinyl record', 'Music', 'S'], ['Crochet', 'Crochet', 'Crafts', 'S'], ['Yarn', 'Yarn', 'Crafts', 'S'], ['Amigurumi', 'Amigurumi', 'Crafts', 'S'], ['Granny square', 'Granny square', 'Crafts', 'S'],
  // ---- Khai'l: basketball, e-bikes like Sur-Ron, 2K, Fortnite
  ['Sur-Ron', 'Sur-Ron', 'E-bikes', 'H'], ['Electric bicycle', 'E-bike', 'E-bikes', 'H'],
  [FW + 'fortnite/images/d/d7/Battle_Bus_-_Vehicle_-_Fortnite.png/revision/latest/scale-to-width-down/960', 'The Battle Bus', 'Fortnite', 'HD'],
  [FW + 'fortnite/images/e/ee/Supply_Llama_-_Container_-_Fortnite.png/revision/latest', 'Supply Llama', 'Fortnite', 'H'],
  [FW + 'fortnite/images/a/a5/Chug_Jug_-_Item_-_Fortnite.png/revision/latest', 'Chug Jug', 'Fortnite', 'H'],
  [FW + 'fortnite/images/7/7a/Slurp_Juice_-_Item_-_Fortnite.png/revision/latest', 'Slurp Juice', 'Fortnite', 'H'],
  [FW + 'fortnite/images/f/fc/Peely_%28v30.00%29_-_Outfit_-_Fortnite.png/revision/latest', 'Peely', 'Fortnite', 'H'],
  [FW + 'fortnite/images/d/d4/Tilted_Towers_%28The_Unvaulting_Event%29_-_Location_-_Fortnite_OG.png/revision/latest/scale-to-width-down/960', 'Tilted Towers', 'Fortnite', 'H'],
  [FW + 'minecraft_gamepedia/images/5/5b/Creeper_JE2_BE1.png/revision/latest/scale-to-width-down/470', 'Creeper', 'Minecraft', 'HD'],
  [FW + 'minecraft_gamepedia/images/8/8f/Steve_%28classic%29_JE6.png/revision/latest/scale-to-width-down/426', 'Steve', 'Minecraft', 'H'],
  [FW + 'minecraft_gamepedia/images/d/d2/Wooden_Pickaxe_JE3_BE3.png/revision/latest', 'Pickaxe', 'Minecraft', 'H'],
  ['Llama', 'Llama', 'Animal', 'H'], ['Parachute', 'Parachute', 'Thing', 'H']
];
GN.howto.picreveal = { rules: ["A photo is hidden under tiles, and the tiles come off one at a time.", "Shout it out (or buzz in on your phone) as soon as you know what it is.", "Guess early for more points: 3 points with most tiles still on, 2 at about half, 1 after that.", "Pick a photo pack below: everything, or one made for each person."], r: [6,10,15], t: [5,8], def: { type: 'rounds', n: 10 }, pl: 8, party: true };
GN.howto.speed = { rules: ["Each player (or team) gets 60 seconds.", "Quick two-choice questions pop up one after another. Say your answer out loud and the host taps it.", "3 right in a row = double points. 6 in a row = triple points. A wrong answer resets your streak.", "Most points after everyone's turn wins."], turns: true, def: { type: 'turns', n: 1 }, pl: 'each', party: true };
