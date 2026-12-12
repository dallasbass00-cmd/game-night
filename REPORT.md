# Living Room Live: overnight report

Written 2026-12-12 around 2:30 AM ET. Live site: https://dallasbass00-cmd.github.io/game-night/

Pages to open first:
- Crowd and sound picker: https://dallasbass00-cmd.github.io/game-night/preview/sounds/
- Design concepts: https://dallasbass00-cmd.github.io/game-night/preview/concepts/

Nothing in this report, the picker, or the concepts shows a real question or answer. Every test ran in Practice Mode or on a copy in my workspace, so your scores, history, played questions and players were never touched.

## A. Overall assessment

The site is in good shape. Every game ran start to finish in my automated tests, with and without phones, and a full Party Mode night reached the podium without errors. The biggest weakness was sound, which matches what you said. The crowd was made in code and sounded fake, the music was made in code, and the "Recorded" effects were short computer beeps.

Tonight's work went mostly into fixing that. The crowd now uses real recordings of real people, with a different reaction for each situation. The music is now real recorded songs. There is also a new "TV studio" set of sound effects made from real bells and brass that you can switch on. The design is unchanged, but there are three clickable design ideas for you to look at.

## B. Completed work

**Crowd sounds (your top priority)**
- Replaced the made-in-code crowd with real recorded crowds. Each situation has its own sound: right answer, wrong answer, new leader, steals and sudden death, funny reveals, winner, and the end-of-night podium.
- Most situations have two or three takes, and the game never plays the same take twice in a row.
- Every take is level-matched when it loads, and dead air at the start is trimmed off. This is so a quiet take isn't drowned out by a loud one. It's mastering, not volume tricks to hide a bad sound.
- New: a short cheer when someone gets points (it never stacks on another crowd sound), a gasp when a steal lands or a shield blocks one, and laughter when a Quiplash-style answer or a drawing is revealed.
- Sound settings > Crowd now has Crowd style (Real crowd or the old one), a crowd volume slider, and a test button for every situation.
- The preview page lets you play every option side by side, the old crowd included.

**Music**
- Added 15 real recorded songs by Kevin MacLeod (free with credit). New defaults: Hep Cats on the menus, Funkorama in Party Mode, Local Forecast during games (played quieter), and Investigations for sudden death. The old made-in-code songs are still in the list.
- The Music tab now has a "Where" selector (Menus, Party Mode, During games, Sudden death), so the page no longer needs scrolling.

**Sound effects**
- New "TV studio" style: a real bell for right answers, a brass fanfare, a bell arpeggio for reveals, a real whoosh, and a chime for stars. The buzzer and tick use the Game show versions.
- The "Make everything" buttons now only show on the Sound effects tab, and the effect rows no longer wrap onto two lines.

**Bug fixes**
- Long crowd sounds would have failed to play (the code stopped a sound before starting it). Found and fixed while testing tonight.

**Design concepts**
- Three clickable mockups in preview/concepts/. Details are in section D.

**Credits**
- CREDITS.md lists every sound, song, and library with its source and license.

**Content**
- I checked all 1,546 questions and items for duplicates and near-duplicates. There were no repeated questions. The checker flagged 34 pairs, but every one was a different question that just shares a wording pattern (like "Which came out first?"). I replaced nothing because nothing needed it. I also spot-checked the items that depend on dates (prices, record counts) and found nothing out of date.

## C. Testing results

| What | How | Result |
|---|---|---|
| Every game start to finish, no phones | Automated test in my workspace, Practice Mode | Passed |
| All phone games and phone features | Same test, with pretend phones | Passed (scores came out as expected) |
| Full Party Mode night to the podium | Same test | Passed |
| Practice Mode saves nothing | Checked the save after the run | Passed |
| Full test rerun after each round of sound changes | Ran 4 times tonight | 0 errors every time |
| Crowd, music and TV studio sounds load and play | Workspace test, plus the live preview page in your Chrome | Passed |
| Freesound crowd takes stream on the live site | Live preview page in your Chrome, played with real clicks | Passed |
| Sound settings pages fit with no scrolling | Screenshots at TV size | Passed |

Not tested yet:
- Real iPhones joining by QR code. This still needs a real test with the family.
- How the sounds actually sound. I can't hear audio, so I picked takes by what each recording is, how long it runs and how loud it gets. Your ears decide.
- The Freesound crowd takes inside the live game itself. They use the same code that worked on the live preview page. I didn't open the live game in your browser because it runs on your real saved data.
- Without internet, the Freesound takes (wrong answer, new leader, gasps, laughs, and one right-answer take) stay silent until they're saved into the site. They never fall back to the robot sound.

## D. Visual redesign concepts

Open https://dallasbass00-cmd.github.io/game-night/preview/concepts/ and click through. Each one has a home screen, a question, a scoreboard and a winner screen, all with placeholder text.

- **A · Prime Time:** a big TV game show stage. Spotlights sweep, marquee lights blink, the letters are gold, and the buttons are chunky and 3D. The scoreboard bars grow up from the floor.
- **B · Tabletop:** a real board game night. A felt table, a fanned hand of game cards, questions on taped-down index cards, and a chalkboard tally for scores.
- **C · Streamline:** clean and modern, like a streaming app. Big type, a featured "Tonight's pick" card, a phone status panel during questions, and a light or dark switch.

Your current design is untouched.

## E. Sound design

Open https://dallasbass00-cmd.github.io/game-night/preview/sounds/. Each situation has a gold "my pick" row and a faded "old" row so you can compare.

| Situation | My pick | Other options on the page |
|---|---|---|
| Right answer | Short real cheer (Freesound) | Two soft cheering bursts, two applause clips |
| Wrong answer | A disappointed "ohhh" crowd | Full build-up and let-down take, sigh, groan |
| New leader | A big crowd "ooh!" | Surprise that turns into cheering, three cheer bursts |
| Steal / sudden death | A voiced crowd gasp | Two more gasps, gasp into gossip, shocked whispering |
| Funny reveal (new) | Crowd laughing | Two more laughs, giggling, hearty laugh |
| Winner | Strong stadium-style cheering | Two more cheering takes, loud applause, a FoolBoyMedia cheer |
| Podium | Long strong cheering | Applause that dies down, applause with whistles, small crowd |
| Kids (idea) | Kids yelling "yeah!" | Kids cheering, kids reacting |
| Right-answer effect | Real "correct" bell | Pleasing bell, chime |
| Big moment effect | Brass fanfare lick | Sax sting, steel drum sting, long fanfare |

Where the sounds come from: a CC0 crowd recording session from GameSoundCon 2024 (made to be given away), a CC BY crowd pack by Gregor Quendel, and CC0 bells, brass and jingles from OpenGameArt and Kenney. The music is Kevin MacLeod's (CC BY). FreePD.com, one of the music sites on my list, has shut down. Everything is free, and CREDITS.md handles the required credits.

## F. New game and feature ideas

These are ideas only. None of them are built.

New games:
1. **Picture Reveal:** a photo is hidden under tiles that come off one by one, and the first phone buzz wins. Wikipedia photos are already wired up, so this is mostly new screens.
2. **Survey Says, live:** the family answers a survey prompt on their phones, then plays Feud against their own answers.
3. **Speed Round:** 60 seconds, as many quick questions as you can, with a combo meter. It could be a Party Mode finale.
4. **Bluff Charades:** one person acts out a real prompt while another fakes one, and everyone votes on phones for who was real.
5. **Family Superlatives night:** after Party Mode, phones vote on awards (Best Comeback, Biggest Trash Talker) and the winners go to the Hall of Fame.

Improvements to what's there:
1. Each player's victory line and win song could play on their phone too when they win.
2. Laughs and gasps could also follow big moments in Two Truths, Liar, and Most Likely To.
3. A "night recap" screen at the end of Party Mode, with stats like most steals, longest streak and best comeback (the stats are already tracked).
4. Phones could show whose turn it is in big colors, not just on the TV.
5. Per-game music, like the sneaky song for Imposter, chosen automatically.

## G. Decisions for Me

**Sound**
1. Let my workspace download from cdn.freesound.org? Options: yes (I save the Freesound takes into the site so they work offline and don't depend on Freesound) or no (they keep streaming). **I recommend yes.** Add it the same way you added opengameart.org.
2. Make "TV studio" the default sound effects? Options: yes, or keep Classic. **I recommend trying it on the picker page first.** If you like the bell and fanfare, say so and I'll make it the default.
3. Keep my crowd picks? Options: keep, or tell me which row to swap for each situation. **I recommend you listen and swap anything you don't love,** since you wanted sounds you'd never want to change.
4. Cheer on every right answer? Options: every time (it never stacks), only for big points, or off. **I recommend every time for now,** then turn it down if it gets old.
5. Laughs on funny reveals? Options: keep or remove. **I recommend keep.**
6. Use the kids cheering anywhere? Options: as a second winner take, for Khai'l's wins only, or not at all. **I recommend a second winner take.**
7. Music defaults? Options: keep Hep Cats, Funkorama, Local Forecast and Investigations, or pick others in Sound settings. **I recommend keep and adjust after one night.**
8. Remove the old made-in-code songs and crowd? Options: remove or keep as backups. **I recommend keeping them for now.**

**Design**
9. Which concept, if any? Options: A, B, C, keep the current design, or mix pieces. **I recommend keeping your current design and borrowing Prime Time's growing scoreboard bars and winner moment,** since you said you like the current look.
10. Light or dark mode switch (from concept C)? Options: add it or skip. **I recommend skipping it,** because a TV in a living room looks best dark.

**Site and setup**
11. Rename the site to living-room-live? You'd do this in GitHub (repo Settings > rename), and the address changes to /living-room-live/. **I recommend yes** when it's convenient, then tell me and I'll update anything that points to the old address.
12. A leftover empty branch called incoming-sounds is in the repo. I couldn't delete it from here. It's harmless, and you can delete it on GitHub's branches page.
13. A real phone test night. **I recommend a 10-minute test with two or three iPhones** before the next real game night.

**Games**
14. Which ideas from section F should I build first? **I recommend Picture Reveal and the Party Mode night recap.**

## H. Walkthrough

1. Open the crowd and sound picker and play the rows in each situation. Note anything you'd swap.
2. Open the live site and press the yellow Practice run button.
3. Go to Settings > Sound. On the Crowd tab, press each test button. On the Music tab, use "Where" to hear each song. On the Sound effects tab, try "Make everything TV studio".
4. Play a quick practice game to hear the right-answer cheer, the new-leader "ooh", and the winner cheering.
5. Open the design concepts and click through all three.
6. Answer the decisions in section G. Short answers are fine, like "1 yes, 2 yes, swap wrong answer to the sigh".

## I. Remaining work

**Finished and verified:** the crowd engine and settings, real music and the Music tab layout, the TV studio effects, the crowd and sound picker page, the three concepts, CREDITS.md, the content duplicate check, and the stop-before-start bug fix. All games passed the automated test 4 times with 0 errors.

**Finished but not fully tested:** how everything actually sounds (needs your ears), and Freesound streaming inside the live game (it worked on the live preview page).

**Waiting for your approval:** everything in section G, and every idea in section F.

**Blocked:** saving the Freesound takes into the site (needs cdn.freesound.org allowed). Pixabay and Sonniss still return errors even though they're on your allowed list. The real iPhone test needs you.

**Next steps:** save the Freesound takes once allowed, apply your picks from the sound page, build the ideas you choose, and run a real phone test.
