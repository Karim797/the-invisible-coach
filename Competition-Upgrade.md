# Competition candidate · 23 December 2026

## Adaptive model with a visible comparison

In the solo reversal duel, the adaptive predictor combines the original order 0–3 Markov ensemble and a recency-weighted direction model. At turn i, both predictors receive only moves 0 through i−1. Their prior predictions are scored against already revealed moves to update the expert mixture; neither the future lane nor reversal time is an input. Shared random tie resolution keeps the comparison consistent. The player sees only revealed moves and can inspect the prediction on any completed turn. At the end, the result compares the original and adaptive models on the same sequence, including the post-reversal period.

The ordinary outsmart mode and friend handoff keep the original predictor.

## Synthetic evaluation

Run `node test_adaptive.cjs`. The benchmark enumerates all 24 built-in 12-turn reversal sequences (three starting lanes, two directions, four reversal positions), plus cycles, constant lanes, block sequences and 300 seeded random sequences. Fixed tie draw 0.5. Brier score is the mean sum of squared differences between predicted lane weights and the one-hot actual lane; lower is better.

| Sequence | Predictions | Original correct | Adaptive correct | Original Brier | Adaptive Brier |
| --- | ---: | ---: | ---: | ---: | ---: |
| Reversals | 288 | 121 | 200 | 0.705 | 0.426 |
| Reversal segment only | 132 | 45 | 84 | — | — |
| Cycles | 72 | 52 | 62 | 0.522 | 0.268 |
| Constant lanes | 36 | 34 | 34 | 0.209 | 0.200 |
| Blocks | 72 | 52 | 52 | 0.446 | 0.462 |
| Seeded random | 3,600 | 1,183 | 1,156 | 0.704 | 0.711 |

Post-reversal top-1 accuracy rises from 34.1% to 63.6%. The random and block examples show that the adaptive expert is not universally better. It is intentionally limited to solo direction-reversal duels. These synthetic layouts match the built-in game generator, and are not a human study or a claim about general prediction ability. Matches use random tie draws, so scores can differ.

`python verify.py` checks the previous reader, 729 sequence cases, the new benchmark, full browser modes (including simulated clocks, race, cup and ghost), reviewed turns and reset. The result and review are checked at 360×600, 768×900 and 1366×900. Physical reaction latency and actual event conditions are untested.

For the opening, show the score and adaptive vs original result from a real recorded local match before cutting to the twelve moves. Keep the actual result even if the player or original model wins.
