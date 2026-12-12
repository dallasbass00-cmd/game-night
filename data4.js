// Part 4: bluffing and social games, twists
var GN = window.GN = window.GN || {};

// Big Fat Liar: everyone writes a fake answer, then spot the real one
GN.liar = [
  {q:"A group of flamingos is called a ___.", a:"Flamboyance"},
  {q:"A group of crows is called a ___.", a:"Murder"},
  {q:"Wombat poop is shaped like ___.", a:"Cubes"},
  {q:"The dot over a lowercase i is called a ___.", a:"Tittle"},
  {q:"Before alarm clocks, people paid 'knocker-uppers' to ___.", a:"Tap on their windows to wake them up"},
  {q:"An octopus has this many hearts: ___.", a:"Three"},
  {q:"Scotland's national animal is the ___.", a:"Unicorn"},
  {q:"Bananas are naturally a tiny bit ___.", a:"Radioactive"},
  {q:"Honey found in ancient Egyptian tombs was still ___.", a:"Safe to eat"},
  {q:"A 'jiffy' is a real unit of ___.", a:"Time"},
  {q:"The guy who invented the Pringles can had some of his ashes buried in ___.", a:"A Pringles can"},
  {q:"Kobe Bryant was named after a type of ___.", a:"Beef (Kobe beef)"},
  {q:"Shaq has a doctorate degree in ___.", a:"Education"},
  {q:"The first thing ever sold on eBay was a broken ___.", a:"Laser pointer"},
  {q:"Sea otters hold ___ while they sleep so they don't drift apart.", a:"Hands"},
  {q:"A shrimp's heart is in its ___.", a:"Head"},
  {q:"Strawberries aren't technically berries, but ___ are.", a:"Bananas"},
  {q:"Roblox was originally called ___.", a:"DynaBlocks"},
  {q:"Before video games, Nintendo started out in 1889 making ___.", a:"Playing cards"},
  {q:"Pac-Man's original name was ___.", a:"Puck-Man"},
  {q:"Mr. Potato Head was the first toy ever advertised on ___.", a:"TV"},
  {q:"In Switzerland it's illegal to own just one ___.", a:"Guinea pig"},
  {q:"Cleopatra lived closer in time to the ___ than to the building of the Great Pyramid.", a:"Moon landing"},
  {q:"The longest common English word with no a, e, i, o, or u is ___.", a:"Rhythms"},
  {q:"Cows have ___ and get stressed when they're separated.", a:"Best friends"},
  {q:"A snail can sleep for up to ___ years.", a:"Three"},
  {q:"The Eiffel Tower gets about ___ taller in the summer heat.", a:"6 inches"},
  {q:"Michael Jordan didn't make his high school's ___ team as a sophomore.", a:"Varsity basketball"},
  {q:"D'Aydrian Harding's first online name was '___IsFunny'.", a:"Adrian (AdrianIsFunny)"},
  {q:"D'Aydrian Harding's mom wrote a book called 'Momma Harding: Influencing the ___'.", a:"Future"},
  {q:"A day on Venus is longer than a ___ on Venus.", a:"Year"},
  {q:"Ketchup was sold in the 1830s as ___.", a:"Medicine"},
  {q:"The fear of long words is called ___.", a:"Hippopotomonstrosesquippedaliophobia"},
  {q:"A baby puffin is called a ___.", a:"Puffling"}
];

// Two Truths and a Lie: topics to write about
GN.twotruths = [
  "Something about school this year","Something you did when nobody was looking","A food you secretly like or hate","Something about when you were little","Something you've done online","A time you got in trouble","Something about a celebrity you met or saw","A talent you have","Something you'd never admit at dinner","A place you've been","Something about your phone","A fear you have","Something about Christmas","A thing you've broken","A dream you had","Something about your best friend"
];

// Family Feud: Our House Edition survey questions
GN.feud = [
  "Name something Mom always says",
  "Name a food our family can't live without",
  "Name something Khai'l lies about",
  "Name the funniest person in this family",
  "Name a place we always end up going",
  "Name something that starts an argument in this house",
  "Name a show or movie we've all watched together",
  "Name the worst chore in the house",
  "Name something Skie and Khai'l fight about",
  "Name a song everyone in the house knows",
  "Name who takes the longest to get ready",
  "Name the best holiday food",
  "Name something you'll always find in our fridge",
  "Name who would survive the longest in a horror movie",
  "Name the best fast food spot"
];

// Who Knows Who: {p} gets replaced by the player in the hot seat
GN.whoknows = [
  {q:"What's {p}'s go-to fast food order?"},
  {q:"What would {p} do first with $1,000?"},
  {q:"What's {p} most scared of?"},
  {q:"What app does {p} use the most?"},
  {q:"Who's {p}'s favorite celebrity right now?"},
  {q:"What's {p}'s worst habit?"},
  {q:"What's {p}'s favorite movie of all time?"},
  {q:"What would {p}'s dream job be?"},
  {q:"What's {p}'s favorite holiday food?"},
  {q:"What's {p}'s most-played song right now?"},
  {q:"Where would {p} go on a dream vacation?"},
  {q:"What's {p}'s comfort show?"},
  {q:"What chore does {p} hate the most?"},
  {q:"What snack would {p} pick at a gas station?"},
  {q:"What's {p}'s biggest pet peeve?"},
  {q:"If {p} were a Sim, what would their aspiration be?"},
  {q:"What's {p}'s Roblox or video game of the moment?"},
  {q:"What time does {p} actually go to sleep?"},
  {q:"What's {p}'s go-to excuse?"},
  {q:"What's the last thing {p} bought?"},
  {fixed:true, p:"H", q:"Who is Khai'l's favorite internet star?", a:"D'Aydrian Harding"},
  {fixed:true, p:"H", q:"What was Khai'l's nickname when he was little?", a:"Mimi"},
  {fixed:true, p:"K", q:"What does Mom still call Klo?", a:"Klobug"},
  {fixed:true, p:"S", q:"What's Skie's all-time favorite movie?", a:"Pretty Woman"},
  {fixed:true, p:"S", q:"What kind of music is Skie's secret weapon that nobody else in the family likes?", a:"Country"},
  {fixed:true, p:"K", q:"What TV show's soundtrack does Klo have a whole playlist for?", a:"Star"},
  {fixed:true, p:"D", q:"Which rapper has the most songs on Dallas's playlists?", a:"Kendrick Lamar (21), with Kanye right behind (16)"},
  {fixed:true, p:"H", q:"What YouTube streamer and rapper is on Khai'l's playlist twice (Yacht and Sevan)?", a:"PlaqueBoyMax"}
];

GN.mostlikely = [
  "Most likely to lie and keep a straight face","Most likely to become famous","Most likely to cry at a movie","Most likely to lose their phone while holding it","Most likely to survive a horror movie","Most likely to die first in a horror movie","Most likely to eat the last of something and not say anything","Most likely to sleep through an alarm","Most likely to start an argument over a game","Most likely to rage quit","Most likely to go viral on TikTok","Most likely to become a millionaire","Most likely to have a secret Roblox account","Most likely to get lost in their own neighborhood","Most likely to talk their way out of trouble","Most likely to laugh at the worst time","Most likely to be late to their own wedding","Most likely to win a reality show","Most likely to get kicked off a reality show","Most likely to say 'I'm five minutes away' when they haven't left","Most likely to burn water","Most likely to adopt 10 pets","Most likely to become a teacher","Most likely to move far away","Most likely to call Mom for help as an adult","Most likely to blame someone else","Most likely to be a Sims player who builds the house and never plays","Most likely to win at 2K and talk about it for a week","Most likely to know every word to a musical","Most likely to fall asleep during a movie they picked","Most likely to have 100 unread texts","Most likely to scream during a scary movie","Most likely to cheat at Uno","Most likely to become a pro athlete","Most likely to write a book","Most likely to forget someone's birthday","Most likely to start a business","Most likely to get scammed online","Most likely to be the last one awake","Most likely to eat something off the floor","Most likely to sing in the shower the loudest","Most likely to rate a movie 10/10 that everyone else hated","Most likely to fight a goose","Most likely to keep a secret forever","Most likely to spill a secret in 5 minutes","Most likely to take 200 selfies for one post","Most likely to become a famous streamer","Most likely to get a tattoo they regret","Most likely to quit a game the second they start losing","Most likely to survive on a deserted island"
];

GN.wyr = [
  "Would you rather never eat pizza again or never eat fried chicken again?","Would you rather be able to fly or be invisible?","Would you rather have unlimited Robux or unlimited VC?","Would you rather live in the Sims or in Roblox?","Would you rather be a famous rapper or a famous NBA player?","Would you rather only watch horror movies or only watch musicals for a year?","Would you rather have no phone for a month or no TV for a year?","Would you rather fight one horse-sized duck or 100 duck-sized horses?","Would you rather be the funniest person in the room or the smartest?","Would you rather time travel to the past or the future?","Would you rather always be 10 minutes late or always be 2 hours early?","Would you rather eat only cereal or only sandwiches forever?","Would you rather be stuck in Hawkins or in Shadyside?","Would you rather sing everything you say or dance everywhere you walk?","Would you rather win a Grammy or an Oscar?","Would you rather go viral like D'Aydrian Harding or win an NBA ring?","Would you rather be a vampire or a werewolf?","Would you rather lose all your Sims saves or all your Roblox stuff?","Would you rather have a pet dragon or a pet dinosaur?","Would you rather never use social media again or never watch a movie again?","Would you rather be able to talk to animals or speak every language?","Would you rather be in a horror movie or a romantic comedy?","Would you rather have a rewind button or a pause button for your life?","Would you rather go on tour with Drake or with SZA?","Would you rather live in a mansion in the middle of nowhere or a tiny apartment in New York?","Would you rather only listen to country or only listen to opera for a year?","Would you rather be a contestant on Family Feud or Jeopardy?","Would you rather have every red light turn green or never wait in a line again?","Would you rather always have to say what you're thinking or never be able to speak again?","Would you rather be the youngest or the oldest sibling?","Would you rather have a personal chef or a personal driver?","Would you rather eat a spoonful of hot sauce or a spoonful of mayo?","Would you rather be stuck in an elevator with your sibling or alone for 3 hours?","Would you rather have to wear a costume every day or pajamas to everything?","Would you rather have your Spotify Wrapped shown on a billboard or your search history read at dinner?","Would you rather be a Disney villain or a Disney sidekick?","Would you rather go to Hogwarts or to Shiz University?","Would you rather have a Madea or a Meemaw as your grandma?","Would you rather be on a reality show or a game show?","Would you rather only drink water or only drink juice forever?"
];

GN.hottakes = [
  "Pineapple belongs on pizza","Cereal is a soup","Hot dogs are sandwiches","LeBron is better than Jordan","Kobe was better than LeBron","D'Aydrian Harding is the funniest person on the internet","Movie theater popcorn is overrated","Christmas music before Thanksgiving is fine","The book is always better than the movie","Horror movies are the best genre","Musicals are better than regular movies","Ketchup goes on eggs","Mac and cheese should be baked, not stovetop","Breakfast for dinner is better than real dinner","Cats are better than dogs","Texting is better than calling","Shoes off in the house, always","Roblox is better than Minecraft","Sims 2 is better than Sims 4","Country music is actually good","The middle child has it the hardest","Summer is better than winter","Waffles are better than pancakes","2000s music is better than today's music","Sequels are usually better","Ranch goes on everything","Sleeping with socks on is fine","Fortnite is still fun","Anime is better than cartoons","It's fine to rewatch the same show over and over","Spades is the best card game","Video games count as a sport","Leftovers are better the next day","Cold pizza is better than hot pizza","Group chats should have a limit of 5 people","Drake has more hits than Kendrick","Boneless wings are just chicken nuggets","Fruit snacks are better than candy","You should never spoil a movie, even years later","Dunking is more fun to watch than 3-pointers"
];

// Rank It: put 5 things in order, then compare
GN.rank = [
  {t:"Best fast food chicken", i:["Popeyes","Chick-fil-A","KFC","Wingstop","Raising Cane's"]},
  {t:"Best Disney movie", i:["The Lion King","Frozen","Moana","Encanto","Lilo & Stitch"]},
  {t:"Best Pixar movie", i:["Toy Story","Coco","Inside Out","Up","Finding Nemo"]},
  {t:"Best NBA player ever", i:["Michael Jordan","LeBron James","Kobe Bryant","Steph Curry","Shaq"]},
  {t:"Best holiday", i:["Christmas","Halloween","Thanksgiving","4th of July","Your birthday"]},
  {t:"Best snack", i:["Hot Cheetos","Takis","Oreos","Doritos","Fruit snacks"]},
  {t:"Best horror villain", i:["Ghostface","Chucky","Michael Myers","Freddy Krueger","The Grabber"]},
  {t:"Best R&B singer", i:["Beyonce","SZA","Usher","Chris Brown","Brent Faiyaz"]},
  {t:"Best Roblox game", i:["Adopt Me!","Brookhaven","Blox Fruits","Grow a Garden","Murder Mystery 2"]},
  {t:"Best superpower", i:["Flying","Invisibility","Super speed","Reading minds","Teleporting"]},
  {t:"Best pizza topping", i:["Pepperoni","Sausage","Extra cheese","Pineapple","Bacon"]},
  {t:"Best musical", i:["Wicked","Hamilton","Grease","High School Musical","Mamma Mia"]},
  {t:"Best Drake song", i:["God's Plan","Hotline Bling","One Dance","Headlines","Passionfruit"]},
  {t:"Best Kendrick song", i:["Not Like Us","HUMBLE.","Money Trees","DNA.","luther"]},
  {t:"Worst chore", i:["Dishes","Laundry","Taking out the trash","Cleaning the bathroom","Vacuuming"]},
  {t:"Best breakfast", i:["Pancakes","Waffles","Chicken and waffles","Cereal","Eggs and bacon"]},
  {t:"Best Sims death", i:["Fire","Drowning in the pool","Cowplant","Pufferfish nigiri","Laughing to death"]},
  {t:"Best sitcom family", i:["The Johnsons (black-ish)","The Coopers (Young Sheldon)","The Simpsons","The Proud Family","The Winslows (Family Matters)"]},
  {t:"Best streaming service", i:["Netflix","Hulu","Max","Disney+","Prime Video"]},
  {t:"Scariest place to be stuck", i:["Haunted house","Elevator","Middle of the ocean","Abandoned mall","Corn maze at night"]},
  {t:"Best ice cream flavor", i:["Cookies and cream","Chocolate","Butter pecan","Mint chocolate chip","Strawberry"]},
  {t:"Best Thanksgiving side", i:["Mac and cheese","Stuffing","Greens","Yams","Potato salad"]},
  {t:"Best Eddie Murphy movie", i:["Coming to America","Norbit","The Nutty Professor","Daddy Day Care","Beverly Hills Cop"]},
  {t:"Best Kevin Hart movie", i:["Ride Along","Get Hard","Central Intelligence","Think Like a Man","Jumanji"]},
  {t:"Best animal to have as a pet", i:["Dog","Cat","Fish","Snake","Hamster"]}
];

// Bracket Battles: 8 entries each
GN.brackets = [
  {t:"Best fast food spot", i:["McDonald's","Chick-fil-A","Popeyes","Wendy's","Taco Bell","Wingstop","Five Guys","Raising Cane's"]},
  {t:"Best Disney movie", i:["The Lion King","Frozen","Moana","Encanto","Coco","Lilo & Stitch","Tangled","The Princess and the Frog"]},
  {t:"Best rapper", i:["Kendrick Lamar","Drake","J. Cole","Kanye West","Lil Wayne","Nicki Minaj","Travis Scott","Eminem"]},
  {t:"Best snack", i:["Hot Cheetos","Takis","Oreos","Doritos","Pringles","Fruit snacks","Popcorn","Honey buns"]},
  {t:"Best horror movie", i:["Scream","It","Get Out","The Black Phone","Fear Street","Halloween","Smile","Five Nights at Freddy's"]},
  {t:"Best R&B song", i:["Snooze","No Scrubs","So Sick","Let Me Love You","Crazy in Love","Yeah!","Thinkin Bout You","Ex-Factor"]},
  {t:"Best basketball player", i:["Michael Jordan","LeBron James","Kobe Bryant","Anthony Edwards","Steph Curry","Shaq","Kevin Durant","Allen Iverson"]},
  {t:"Best video game", i:["Roblox","The Sims","Minecraft","NBA 2K","Fortnite","Mario Kart","GTA V","Pokemon"]},
  {t:"Best comedy movie", i:["Friday","Norbit","Big Daddy","Ride Along","Mean Girls","Coming to America","She's the Man","Daddy Day Care"]},
  {t:"Best musical", i:["Wicked","Hamilton","Grease","Dreamgirls","Mamma Mia","Heathers","High School Musical","The Greatest Showman"]}
];

// Presentation Karaoke word banks
GN.karaoke = {
  titles:["Why Pigeons Are Government Spies","The Secret Life of Socks","How to Become a Professional Napper","Why Khai'l Should Be in Charge","The Science of Burnt Toast","My Business Plan: Selling Air","Why Cereal Is Actually a Soup","A History of Grandma's Purse","Top Secret: What Cats Do at Night","How I Became the Best 2K Player Alive","The Dangers of Unread Group Chats","Why Every House Needs a Llama","Inside the Mind of a Microwave","The Rise and Fall of the Fidget Spinner","How to Survive a Family Dinner","Why My Room Is Clean (A Lie)","The Truth About the Upside Down","My Plan to Win Family Feud","How to Train Your Goldfish","Why Mondays Should Be Illegal"],
  words:["SYNERGY","CHAOS","THE PLAN","BANANA","TRUST ME","PROFIT","WHY?","BREAKING NEWS","SPOILER","WARNING","PHASE 2","THE TRUTH","OOPS","DESTINY","LEGENDARY","CERTIFIED","EXCLUSIVE","NO REFUNDS"],
  facts:["93% of experts agree with me","This has never been done before, and for good reason","Scientists are still confused","My lawyer told me not to show this slide","This changed everything","Nobody talks about this enough","This is why we can't have nice things","Studies show this is true (I made the study)","This slide is legally binding","Historians will remember this moment"],
  chart:["Snacks eaten","Times Mom said no","Hours of sleep","Robux spent","Arguments won","Vibes","Patience left","Excuses used","Brain cells","Aura points"],
  people:["Abraham Lincoln (probably)","A random guy at Walmart","Your future self","Beyonce, allegedly","A very wise llama","The Grim Reaper from The Sims","Somebody's uncle","Sheldon Cooper","Madea","The Demogorgon"],
  pics:["llama","rocket","ghost","crown","pizza","ball","toaster","cat","money","trophy"]
};

// Rulette wheel rules
GN.rules = [
  "Talk like a news anchor","Start every answer with 'Respectfully...'","No saying 'yes' or 'no'","Stand up when you answer","Point at someone else when you answer","Wrong answers lose a point","Whisper every answer","Hype yourself up like D'Aydrian before you answer","Answer in your best Mom voice","Compliment the last player before you answer","British accent only","Nobody can say anyone's name","Clap twice before you answer","Talk about yourself in third person","Sing your answer","Points are doubled this round","Lowest score picks the next game","Answer with your eyes closed","You have to do a dance move after a right answer","Add 'in my humble opinion' to every answer","The person on your left answers for you once","Every answer has to rhyme with your name, or try","Speak like a pirate","If you laugh, you lose a point"
];
