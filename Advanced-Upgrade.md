# RC26 · Counterfactual replay

## The problem
A score and adaptive prediction comparison show what happened, not what made a difference. For a completed 12-turn ordinary match, the recorded prediction tie draws allow the same model to replay a modified past. Enumerate the 24 one-move alternatives, rank the resulting escape counts, and reveal every downstream changed prediction. The original score and actual moves are never rewritten; subsequent player moves are held fixed. This is a model counterfactual, not a causal claim about human behavior or a prediction of the next match.

## Local evidence (23 December 2026)
- 7,200 alternatives across 300 seeded synthetic matches. Best hindsight edit improved the hypothetical escape count in 293/300; changed later model guesses in 259/300. These are synthetic hindsight results, not a human study or a guaranteed improvement.
- 300 complete alternative searches: median 0.262 ms, P95 0.945 ms on the local Node run.
- 729 existing sequence checks and 5,150 coach-estimate/sparse-data checks passed. Full `verify.py` exited 0. Browser counterfactual, score isolation, and original-match journey passed at 360×600, 768×900, and 1366×900.

## Reproduce and interpret
Run `node test_counterfactual.cjs` and `python verify.py` with the existing local dependencies and Chromium. The analysis uses the ordinary free-play predictor and preserves Solo duel's existing adaptive experiment, friend handoff, and actual scores. No paid inference or human subject testing.

## First ten seconds
Start from a completed ordinary twelve-move match. “What if I changed just one decision?” Open the rewind panel, reveal the actual versus hypothetical outcome, and show one changed later prediction. Use the result of the match actually recorded; explain that later player moves are fixed. Then demonstrate the adaptive reversal duel.

![Local synthetic completed match with one hypothetical edit](Advanced-Preview.png)
