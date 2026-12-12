# Living Room Live: overnight project progress

Last updated: 2026-12-12 morning (batch from the walkthrough applied and pushed)
Status: FINISHED (REPORT.md written). Scheduled runs: nothing left to do without Dallas's answers to REPORT.md section G. Skip.

## Rules (from Dallas)
- The live site is the main project (main branch, GitHub Pages). Don't touch the old Claude artifact.
- Dallas is a player. NEVER show him real questions, answers, or screenshots with them.
- Test only in Practice Mode / the yellow Practice Run button. Never change real saved data.
- Small, clearly-good fixes can go straight to the live site. Big stuff (redesigns, major new features, big mechanic changes) goes to the preview copy at /preview/ and into the report for Dallas to decide.
- Content: Dallas said to just fix weak/repetitive questions myself and tell him how many changed (no details).
- Free assets only. Track every asset's source and license in CREDITS.md.
- Sound: try TV game show, modern/clean, and per-game identities. He finds the current "Recorded" sounds robotic. Real recorded music is preferred if good.
- PRIORITY: crowd sounds (cheers, applause, reactions) sound horrible. Replace with natural, high-quality recordings, different per situation (correct, wrong, big win, celebration, general reactions). Give Dallas previews to compare.
- Allowed download hosts now include opengameart.org, incompetech.com, freepd.com.
- Writing for Dallas: no em dashes, no semicolons, no one-sentence paragraphs, plain language.
- Final report sections A to I are listed in the overnight brief (A assessment, B completed work, C testing, D redesign concepts, E sound, F ideas, G decisions, H walkthrough, I remaining work).

## Files
- index.html (CSS + script tags), app.js (everything), themes.js, data1-7.js (content), songs_all.js, sounds/ (audio), preview/ (redesign concepts and work in progress)

## Phases
- [x] 1. Audit the current site and code
- [x] 2. Full test (sandbox, fake phones: all games with and without phones plus a party run, 0 errors, practice saved nothing. Real iPhone test still needs Dallas.)
- [x] 3. Fix high-confidence problems (straight to live, small commits)
- [x] 4. Research (party games, design, sound)
- [x] 5. Sound design: new sound sets with previews, real music options, CREDITS.md
- [x] 6. Visual redesign concepts: 3 clickable previews in /preview/concepts/
- [x] 7. Game content review and fixes, game improvements
- [x] 8. Retest everything
- [x] 9. Final report (REPORT.md in repo + summary message to Dallas)

## Where I stopped
- CROWD SOUNDS (priority) done, first pass:
  - New crowd engine in app.js (CROWD table, crowdLoad, crowd(kind)). Situations: correct, aww, ooh, gasp, cheer, podium, applause, laugh. Old synth kept as crowdSynth, selectable in Sound settings > Crowd > Crowd style.
  - Local recorded clips in sounds/crowd/ (Quendel CC BY 4.0, Blender applause CC BY 3.0, expl0it3r CC0).
  - aww / ooh / gasp / laugh / short cheer stream from Freesound CDN (GameSoundCon 2024 walla, CC0). Sandbox can't download cdn.freesound.org (403), and moving files through Chrome was blocked by auto mode. ASK DALLAS to allow cdn.freesound.org so the chosen files can be saved into sounds/crowd/.
  - Preview page: preview/sounds/index.html (compare all options, my picks, old synth).
  - CREDITS.md created.
- MUSIC done, first pass: 15 Kevin MacLeod songs (CC BY 4.0) in music/, 96 kbps. Defaults: menu Hep Cats, party Funkorama, games Local Forecast, sudden death Investigations. One-time switch from the old synth songs (S.snd.musv = 2). Old synth songs still selectable. Music tab now has a Where selector so nothing scrolls. FreePD.com has shut down.
- Full test rerun after crowd + music: 0 errors, practice saved nothing. Pushed to main.
- SFX: new "TV studio" style (real bells, brass, CC0) in sounds/show/, option in Sound effects. Not made the default (Dallas decides). Preview page also covers SFX now. Fixed bug: long crowd takes threw (stop before start).
- Redesign concepts DONE: preview/concepts/ (index, prime-time, tabletop, streamline), placeholder content only.
- Content check: 1,546 items, 0 duplicates, nothing replaced. Retest: 4 full runs, 0 errors. REPORT.md written.
- Round 2 (Dallas allowed cdn.freesound.org and asked for 4 features): Freesound takes saved in sounds/crowd/fs, Party Mode night recap (phase 'recap'), per-game music (CATMUS/GAMEMUS, S.snd.gameAuto), phone win screen (view k:'won', phoneWin), Picture Reveal (data8.js, prStart/prLoad/prHTML). Full run 5: 0 errors. Sweep of 196 screens at 2 TV sizes: clean. REPORT.md rewritten. DONE.
- (old) music research (freepd CC0 / incompetech CC BY), SFX review, then redesign concepts (phase 6), content review, retest, REPORT.md.

- Morning batch (BATCH.md items 1-15) applied in one push: studio fx defaults, crowd only on winner/results/podium, robot songs+crowd removed, Look switcher (GN.looks, S.look, html[data-look]), Picture Reveal packs (data8.js 4th field) + early points + more decks, Speed Round (ENG.speed). Full run 6: 0 errors. Sweep in all 4 looks: clean.
