# Living Room Live: overnight report

Last updated 2026-12-12 overnight. Live site: https://dallasbass00-cmd.github.io/game-night/

Pages to open first:
- Crowd and sound picker: https://dallasbass00-cmd.github.io/game-night/preview/sounds/
- Design concepts: https://dallasbass00-cmd.github.io/game-night/preview/concepts/

Nothing in this report, the picker, or the concepts shows a real question or answer. Every test ran in Practice Mode or on a separate copy in my workspace, so your scores, history, played questions and players were never touched.

## Afternoon update (2026-12-12): full-layout looks

The looks now change the whole layout, not just the colors. There are 5 looks plus Current, under Players & teams > Settings > Look:
- **Prime Time:** a game show stage with a big gold logo, spotlights on each player, a giant Party Mode button and 3D game tiles. In games, the question sits on a lit stage and the scores stand like podiums. The winner gets a spotlight.
- **Tabletop:** a felt table with the games fanned out as a hand of cards, Party Mode as a board game box, a chalkboard for wins and a sticky note for the phone code. Questions are index cards taped down, and scores are paper tags.
- **Streamline:** a streaming-app layout with a big "Tonight's pick" banner, a row of game cards and a Top 5. In games, the scoreboard moves to a panel on the right side.
- **Arcade (new):** a retro 8-bit cabinet with neon pixel text, a SELECT GAME menu, PLAYER SELECT, HIGH SCORES and PRESS START. In games, the scores become a HUD across the top and questions show up in a video game text box.
- **Comic Book (new):** the home screen is a comic page of panels with a WOW! burst, caption boxes and POW!/ZAP! stickers. In games, questions show up in speech bubbles, and the winner gets a WINNER! sticker.

Every look's home screen shrinks itself to fit the TV. All 100 screens were checked in every look, and the full test of every game passed again.

## Morning update (2026-12-12): the change list is done

Everything from our walkthrough this morning went live in one push. The full list is in BATCH.md.

- **Sound effects:** right answer is the TV studio bell, big moments are the brass fanfare, and the star sound is the winner jingle (it plays once even when several stars land together). Reveal, whoosh, buzzer and tick are unchanged.
- **Crowd:** no crowd sounds during games anymore. The crowd only plays on the winner screen after each game, on Party Mode results when stars are handed out, and on the Party Mode podium. The crowd demo and the test buttons now show just those 3 moments.
- **Robot sounds removed:** the old made-in-code songs and the old made-in-code crowd are gone from the site. Anyone who had a robot song picked gets the real song instead.
- **Look switcher:** Settings > Players & settings > Settings > Look. Pick Current, Prime Time, Tabletop or Streamline. It changes the TV and the phones, and it's saved.
- **Picture Reveal:** more points for guessing early (3 with most tiles still on, 2 at about half, 1 after that). It's now also in the Phone Party and Chaos Mix decks, and it was already in Totally Random. There are new photo packs for Dallas, Klo, Skie, Khai'l and Mom, with 110 photos in all, including pictures from Fortnite, Minecraft, Roblox, The Sims, The Vampire Diaries, Riverdale and Twitch. No real people.
- **Speed Round (new game):** each player gets 60 seconds of quick two-choice questions. 3 in a row is double points, 6 in a row is triple. It's in the All-Around and Trivia decks. It borrows questions from Fact or Cap and Which Is More but doesn't mark them as played, so those games keep their questions.
- **Testing:** the full test of every game (now including Speed Round) passed with zero errors and Practice Mode saved nothing. Every screen was checked in all 4 looks with nothing spilling off screen. All 110 photos loaded in your Chrome.
- **One thing to know:** the show and game pictures come from fan wikis and load live. If one of those sites changes a picture's address someday, that photo shows "didn't load, press Next" instead of breaking the game.

## A. Overall assessment

The site is in good shape and ready for tonight. Every game ran start to finish in my automated tests, with and without phones, five separate times. A full Party Mode night also reached the podium and the new recap screen without errors. I checked every screen at two TV sizes, and nothing spills off the screen.

The biggest weakness was sound, which matches what you said. The crowd was made in code and sounded fake, the music was made in code, and the "Recorded" effects were short computer beeps. Most of tonight went into fixing that. The crowd now uses real recordings of real people, with a different reaction for each situation, and it works without internet. The music is real recorded songs that change to fit each game. There's also a new "TV studio" set of sound effects made from real bells and brass that you can switch on.

On top of that, four new features are built and live: Picture Reveal, the Party Mode night recap, your win song and victory line on your phone, and music that fits each game. The design is unchanged, but there are three clickable design ideas for you to look at.

## B. Completed work

**Crowd sounds (your top priority)**
- Replaced the made-in-code crowd with real recorded crowds. Each situation has its own sound: right answer, wrong answer, new leader, steals and sudden death, funny reveals, winner, and the end-of-night podium.
- Most situations have two or three takes, and the game never plays the same take twice in a row.
- Every take is level-matched when it loads, and dead air at the start is trimmed off. This is so a quiet take isn't drowned out by a loud one. It's mastering, not volume tricks to hide a bad sound.
- All crowd recordings are saved inside the site now, so they work even if the internet or Freesound is down.
- New moments: a short cheer when someone gets points (it never stacks on another crowd sound), a gasp when a steal lands or a shield blocks one, and laughter when a Quiplash-style answer or a drawing is revealed.
- Sound settings > Crowd has Crowd style (Real crowd or the old one), a crowd volume slider, and a test button for every situation.

**Music**
- Added 15 real recorded songs by Kevin MacLeod (free with credit). Menus play Hep Cats, Party Mode plays Funkorama, and sudden death plays Investigations.
- **New: music that fits each game.** Trivia gets a calm song, guessing games get an upbeat one, and bluffing games like Imposter, Big Fat Liar and Two Truths get a sneaky song. Hot Potato gets a tense one and Price Is Right gets a polka. If you'd rather hear one song for every game, switch Sound settings > Music > During games > Song choice to "Always my pick below".
- The Music tab has a "Where" selector (Menus, Party Mode, During games, Sudden death), so the page doesn't need scrolling. The old made-in-code songs are still in the list.

**Sound effects**
- New "TV studio" style: a real bell for right answers, a brass fanfare, a bell arpeggio for reveals, a real whoosh, and a chime for stars. Try it with "Make everything TV studio" on the Sound effects tab. Your current picks are unchanged.

**New features**
- **Picture Reveal (new game, in the All-Around section and the All-Around party deck):** a photo from Wikipedia is hidden under 20 tiles that come off one at a time. Name it first to score. The tiles pause while someone has buzzed in on their phone. There are 42 photos of landmarks, animals, food and everyday things (no people). I checked that all 42 photos load at good quality in your Chrome. In Practice Mode it shows a striped practice picture instead, so nothing gets spoiled.
- **Party Mode night recap:** after the awards, a new screen shows every player's stars, games won, 2nd places, points, steals, power-ups used, best win streak and spots climbed. The best number in each column is highlighted in gold. Below it is a "game by game" strip showing who won each game. It's saved with the party in the Hall of Fame.
- **Win screen on phones:** when you win a game (or the whole party), your phone shows a gold "YOU WON!" screen with your victory line and plays your own win song (Android phones also vibrate, but iPhones don't allow that). There's a button to play the song again.

**Fixes found while testing tonight**
- Long crowd sounds would have failed to play (the code stopped a sound before starting it). Fixed.
- The sound effect rows were wrapping onto two lines, and the "Make everything" buttons showed on every sound tab. Both fixed.

**Other**
- Three clickable design concepts in preview/concepts/ (section D).
- CREDITS.md lists every sound, song, photo source and library with its license.
- Content check: I checked all 1,546 questions and items for duplicates. There were no repeated questions. The checker flagged 34 pairs, but every one was a different question that just shares a wording pattern (like "Which came out first?"), so I replaced nothing. I also spot-checked the items that depend on dates (prices, record counts) and found nothing out of date.

## C. Testing results

| What | How | Result |
|---|---|---|
| Every game start to finish, no phones | Automated test in my workspace, Practice Mode | Passed (5 runs) |
| Every phone game and phone feature | Same test, with three pretend phones | Passed |
| Full Party Mode night, podium, awards and recap | Same test | Passed |
| Practice Mode saves nothing | Checked the save after every run | Passed |
| Every screen at TV size (1920x1080 and 1366x768) | 196 screen checks for anything spilling off screen | Passed |
| Picture Reveal tiles, reveal, next photo | Practice run plus a run with a stand-in photo | Passed |
| Picture Reveal pauses while someone has buzzed in | Pretend phones | Passed |
| All 42 Picture Reveal photos load | Checked in your Chrome | 42 of 42 |
| Music changes to fit each game | Started 8 different games | Passed |
| Phone win screen, victory line and win song button | Pretend phones | Passed |
| Old saves still work (your settings, history kept) | Loaded a save made the old way | Passed (your effect picks and history stay the same, and music switches to the real songs) |
| Crowd, music and TV studio sounds load | Workspace, plus the live site in your Chrome | Passed |
| Live site has every new file | Checked in your Chrome | Passed |

Not tested yet:
- Real iPhones joining by QR code. The phone win song is the main thing to listen for, since iPhones only allow sound after you've tapped something on the phone (picking your name counts).
- How the sounds actually sound. I can't hear audio, so I picked takes by what each recording is, how long it runs and how loud it gets. Your ears decide.
- Picture Reveal with real photos inside the live game. The photo loader is the same code I checked against all 42 photos, but I didn't open the live game in your browser because it runs on your real saved data.

## D. Visual redesign concepts

Open https://dallasbass00-cmd.github.io/game-night/preview/concepts/ and click through. Each one has a home screen, a question, a scoreboard and a winner screen, all with placeholder text.

- **A · Prime Time:** a big TV game show stage. Spotlights sweep, marquee lights blink, the letters are gold, and the buttons are chunky and 3D. The scoreboard bars grow up from the floor.
- **B · Tabletop:** a real board game night. A felt table, a fanned hand of game cards, questions on taped-down index cards, and a chalkboard tally for scores.
- **C · Streamline:** clean and modern, like a streaming app. Big type, a featured "Tonight's pick" card, a phone status panel during questions, and a light or dark switch.

Your current design is untouched.

## E. Sound design

Open https://dallasbass00-cmd.github.io/game-night/preview/sounds/. Each situation has a gold "my pick" row (what the game uses now) and a faded "old" row so you can compare. The page plays sounds exactly the way the game does.

| Situation | My pick | Other options on the page |
|---|---|---|
| Right answer | Short real cheer | Two soft cheering bursts, two applause clips |
| Wrong answer | A disappointed "ohhh" crowd | Full build-up and let-down take, sigh, groan |
| New leader | A big crowd "ooh!" | Surprise that turns into cheering, three cheer bursts |
| Steal / sudden death | A voiced crowd gasp | Two more gasps, gasp into gossip, shocked whispering |
| Funny reveal | Crowd laughing | Two more laughs, giggling, hearty laugh |
| Winner | Strong stadium-style cheering | Two more cheering takes, loud applause, another crowd cheer |
| Podium | Long strong cheering | Applause that dies down, applause with whistles, small crowd |
| Kids (idea) | Kids yelling "yeah!" | Kids cheering, kids reacting |
| Right-answer effect | Real "correct" bell | Pleasing bell, chime |
| Big moment effect | Brass fanfare lick | Sax sting, steel drum sting, long fanfare |

Where the sounds come from: a CC0 crowd recording session from GameSoundCon 2024 (made to be given away), a CC BY crowd pack by Gregor Quendel, and CC0 bells, brass and jingles from OpenGameArt and Kenney. The music is Kevin MacLeod's (CC BY). FreePD.com, one of the music sites on my list, has shut down. Everything is free, and CREDITS.md handles the required credits.

## F. New game and feature ideas

**Built tonight:** Picture Reveal, the Party Mode night recap, the phone win screen, and music that fits each game (details in section B).

Still ideas, not built:
1. **Survey Says, live:** the family answers a survey prompt on their phones, then plays Feud against their own answers.
2. **Speed Round:** 60 seconds, as many quick questions as you can, with a combo meter. It could be a Party Mode finale.
3. **Bluff Charades:** one person acts out a real prompt while another fakes one, and everyone votes on phones for who was real.
4. **Family Superlatives:** phones vote on fun awards at the end of the night (Best Comeback, Biggest Trash Talker), and the winners go to the Hall of Fame.
5. **Picture Reveal extras:** more points for guessing early, and photo packs for each player's interests.
6. **More crowd moments:** laughs and gasps after big moments in Two Truths, Big Fat Liar and Most Likely To.

## G. Decisions for Me

**Sound**
1. Make "TV studio" the default sound effects? Options: yes, or keep your current picks. **I recommend trying it on the picker page first.** If you like the bell and fanfare, say so and I'll make it the default.
2. Keep my crowd picks? Options: keep, or tell me which row to swap for each situation. **I recommend you listen and swap anything you don't love,** since you wanted sounds you'd never want to change.
3. Cheer on every right answer? Options: every time (it never stacks), only for big points, or off. **I recommend every time for now,** then turn it down if it gets old.
4. Laughs on funny reveals? Options: keep or remove. **I recommend keep.**
5. Use the kids cheering anywhere? Options: as a second winner take, for Khai'l's wins only, or not at all. **I recommend a second winner take.**
6. Music that fits each game: keep my matches, or change any? **I recommend keeping them for one night,** then telling me which ones feel wrong.
7. Remove the old made-in-code songs and crowd? Options: remove or keep as backups. **I recommend keeping them for now.**

**New features**
8. Picture Reveal scoring: keep it at a flat 1 point, or give more points for guessing with fewer tiles gone? **I recommend more points for early guesses,** because it makes buzzing in early a real gamble.
9. Should Picture Reveal show up in random Party Mode decks too, not just All-Around? **I recommend yes.**

**Design**
10. Which concept, if any? Options: A, B, C, keep the current design, or mix pieces. **I recommend keeping your current design and borrowing Prime Time's growing scoreboard bars and winner moment,** since you said you like the current look.
11. Light or dark mode switch (from concept C)? Options: add it or skip. **I recommend skipping it,** because a TV in a living room looks best dark.

**Site and setup**
12. Rename the site to living-room-live? You'd do this in GitHub (repo Settings > rename), and the address changes to /living-room-live/. **I recommend yes** when it's convenient, then tell me and I'll update anything that points to the old address.
13. A leftover empty branch called incoming-sounds is in the repo. I couldn't delete it from here. It's harmless, and you can delete it on GitHub's branches page.
14. A real phone test. **I recommend a 10-minute test with two or three iPhones** before the next real game night.

**Games**
15. Which idea from section F should I build next? **I recommend Picture Reveal's early-guess points and Survey Says, live.**

## H. Walkthrough

1. Open the crowd and sound picker and play the rows in each situation. Note anything you'd swap.
2. Open the live site and press the yellow Practice run button.
3. Go to Settings > Sound. On the Crowd tab, press each test button. On the Music tab, use "Where" to hear the songs. On the Sound effects tab, try "Make everything TV studio".
4. Play a quick practice round of Picture Reveal (All-Around section) to see the tiles come off.
5. Join on your phone and win a quick practice game to see the phone win screen.
6. Open the design concepts and click through all three.
7. Answer the decisions in section G. Short answers are fine, like "1 yes, 2 yes, swap wrong answer to the sigh".

## I. Remaining work

**Finished and verified:** the crowd engine (saved offline), real music, music that fits each game, the TV studio effects, Picture Reveal, the night recap, the phone win screen, the sound picker page, the three concepts, CREDITS.md, the content check, and the fixes. All games passed the automated test 5 times with 0 errors, and every screen passed the TV size check.

**Finished but not fully tested:** how everything actually sounds (needs your ears), the win song on real iPhones, and Picture Reveal with real photos inside the live game (the photos themselves all loaded in your Chrome).

**Waiting for your approval:** everything in section G, and the ideas in section F.

**Blocked:** the real iPhone test needs you. Pixabay and Sonniss still return errors even though they're on your allowed list (I didn't need them).

**Next steps:** apply your picks from the sound page, build the ideas you choose, and run a real phone test.
