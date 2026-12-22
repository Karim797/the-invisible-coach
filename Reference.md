# The Invisible Coach

## RC19 · Which rule needs practice?

One miss in two SHIFT calls and one miss in eight MATCH calls deserve different drills. The coach considers how many attempts it saw, shows the evidence and opens practice on the lane that needs attention.

For each observed rule the posterior mean error estimate is (misses + 1) / (attempts + 2), using a Beta(1,1) prior. The highest estimate among rules with observed misses gets practice priority, with more observations breaking ties. The first target is placed in the highest-ranked missed lane. Clean rounds remain practice opportunities. Estimates describe this round only. Tests cover 5,150 combinations of sample size and miss count.

![Decision example](Intelligence-360.png)

## One decision, three layouts

Pick a missed call in the replay and play it again. The original layout comes first. The next two move the same target through the other lanes. See which picks followed the shape and which returned to the old lane.

[Design, evidence and limits](Design.md)

![Example](Flagship-360.png)

## Take the booth results with you

After a round, open the leaderboard and export the five highest ranked results as CSV. Each row records the round, game mode, points and accuracy. Ties go to higher accuracy, then the earlier round.

![RC17 example](Display-360.png)

## See the mistake before the retest

In Learn SHIFT, pick the displayed shape on purpose. Compare your lane with the target. The coach distinguishes matching the cue from skipping past the target. The feedback clears before the next cue.

![RC16 example](Spotlight-360.png)

## Protect a booth tournament

If the race tab becomes hidden, the unfinished match is discarded. The host can restart it with a fresh draw. Completed cup matches and the next pair of players stay in memory while the tab remains open.

![RC15 example](Final-360.png)

## Where the duel turned

After both players finish, review each shared cue where their results differed. Both choices and response times appear together in the review. Extra calls count toward the final scores and are listed separately. Screenshots show automated play with simulated timing.

![RC14 review](Focus-360.png)

## Where did the player miss?

Every replay groups attempts by the lane that contained the correct answer. Select a lane to jump to its first mistake or its slowest correct hit. Empty lanes show no percentage. The display stays hidden between duel turns.

![RC13 feature](Feature-1366.png)

## Quick start

A spectator can see who won a point. Can the player see exactly why they lost it?

[Submission draft](Devpost.md) · [Demo outline](Recording.md)

![Interactive review](Replay12-1366.png)

Try Learn SHIFT before a timed round. Shape keys now match the arena artwork and the banner clears during play.

![RC12 desktop view](Studio.png)

Older recordings and screenshots below show earlier builds. Record a new live demonstration for submission.

Serve with python -m http.server 8010 and visit http://127.0.0.1:8010/. Choose Live race for same-keyboard play. Try Learn SHIFT for an untimed introduction.

Visitors learn one rule, then have to override it. Two players can race on one keyboard, run a four-person cup or compete with their own recorded reactions. A second browser window mirrors the cup for spectators. The review shows all twelve calls, both inputs and the running score.

Kotlin generates balanced cue blocks. The browser scores the first correct race input. In solo and sequential duels, multiple input events cannot count again until the next animation frame. Hiding the tab discards the interrupted attempt and preserves a completed first player’s result. The coach retests a difficult rule with the lanes rearranged.

## Recovery behavior

Visibility recovery covers solo and sequential duels. Live Race and Ghost Sprint keep their own deadlines. Browser timing includes device latency. Verify physical keyboard and touchscreen behavior. Document your genuine JetBrains workflow before submission.

![Recovery capture](FairPlay.png)

## Reproduce the local checks

Use Python 3.12 and Node.js 24. Stop other copies of the app first. From the extracted folder run the following in a virtual environment.

    python -m pip install playwright
    python -m playwright install chromium
    python verify.py

The runner starts disposable local servers, exits on failure and closes its servers afterwards. CHROME_BIN optionally selects a Chromium executable.

Replay tests independently reconstruct each point and both running totals from exported choices. They include a timeout, two misses, a wrong answer followed by a correct answer and a reset. The original 32 Kotlin decks still pass 7,680 cue checks.

Times reflect the browser event loop. The first correct event processed wins. No hardware timing guarantee. Check physical keyboard and touchscreen and document real JetBrains development.

See Verification.txt for selected test output. The included MP4 clips are earlier local rehearsals.

## Guided tour

A disputed point takes one click to inspect. Every race keeps all twelve calls with the displayed shapes, chosen lanes, input times and running score.

Finish a Live race or cup match. Choose Review all 12 calls. Use the arrow keys or tap a call. Compare both inputs and the correct lane. Save CSV before the next race clears the review. A blank input means the player did not answer before the point closed.

![RC9 browser capture](Review.png)

Did you learn the rule or memorize the lane? Six calls later, the coach moves every correct answer. Visitors can learn SHIFT without a timer or train the rule that caused the most trouble in a round.

Choose Learn SHIFT. Deliberately match a shape instead of choosing its successor. Show the correction, finish the six cues and select Switch lanes. The same six targets move to different lanes. Compare both scores. After a solo round, select Train my weakest rule.

![Browser preview](Coach.png)

Four visitors can play a knockout cup on a single keyboard. A second browser window gives the audience a live scoreboard without collecting names.

Serve over localhost or HTTPS. Open Live race → 4-player cup → Crowd screen. Move the new window to another monitor on the same computer and return focus to the game. Play 1 vs 2, then 3 vs 4. The winners meet in the final. Ties replay the match. A new cup clears the bracket. Refreshing the game discards the bracket and requires a fresh audience window.

![Browser preview](Crowd.png)

## Ghost Sprint

Your first six reactions become your next opponent. Race your own mistakes on the same six cues, then see which decision cost the most time.

Open Ghost Sprint. Play with 1, 2, 3 or touch. Purple shows your first attempt, including the lane you pressed if the replay reaches that instant. Every miss adds one second. A timeout takes three seconds plus the penalty. The first run lives in page memory only. Improvement can reflect memorizing the deck.

Run python ghost_check.py with Playwright Chromium and the site on port 8010. Checks cover replay and timeout at 360 and 1280 pixels. Signature.mp4 uses automated inputs with a controlled clock and edited timing.

Preview.mp4 shows the broader experience.

## Overview

One screen supports solo play, sequential duels and a simultaneous two-player race. The next player can start without creating an account.

## Booth setup
Open index.html directly or serve the folder with python -m http.server 8010 and visit http://127.0.0.1:8010/. The Docker build copies only playable files and the license. The core game works without external assets. Speech synthesis is optional and depends on the device. Use a landscape display for two players.

## Live race
Choose Live race. Player 1 uses A S D. Player 2 uses J K L. Touch the corresponding side on a shared touchscreen. Match the shape or, when SHIFT appears, choose the next shape in the cycle. First correct input scores. A wrong answer locks only that side. Twelve calls, up to four seconds each. Rematch starts a fresh set. Browser input order determines the winner. This is a booth game, not a calibrated timing instrument.

## Solo and duel
In 45 seconds score 100 per hit and lose 50 per miss. The solo coach introduces SHIFT after six hits. Sequential duel presents the same deck to both players. Retry missed calls after a round. Practice leaves scores unchanged. Next player resets the board in place. The leaderboard keeps five anonymous results from solo and sequential rounds on this device, including across reloads where browser storage is available. Clear booth scores clears that ranking and the best score. Race scores are separate. No backend is required.

## Build and tests
The Kotlin compiler 2.0.21 bundled with IntelliJ IDEA Community 2024.3.5 and JetBrains Runtime 21 generated the shipped decks. Inspect src/Duel.kt. Each six-cue block assigns exactly two correct answers to each lane. The first 12 cues form a race. Sequential duels use the full decks. From a UTF-8 terminal run the following.

    kotlinc src/Duel.kt -include-runtime -d duel.jar
    java -jar duel.jar > decks.js
    node test_decks.cjs

With a local server on 8010 and Playwright Chromium installed, run python test_browser.py and python test_race.py. CHROME_BIN optionally selects the browser. The tests use simulated time and touch. Check physical keys and touchscreen at the booth. A graphical IDE session was unavailable. Demonstrate actual development inside an eligible JetBrains tool and retain evidence for the entry. Eligibility of bundled compiler use alone is unconfirmed.

Preview.mp4 is a silent local browser rehearsal with edited timing. Devpost.md is the English draft. Recording.md gives the final demo plan.
