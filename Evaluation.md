# Can your last match beat you?

Choose **Can you outsmart the coach?** and finish twelve moves. Select **Face your own pattern**. The second round compares a model fitted to your first match with the live coach on identical moves. The pink squares mark catches by your first match. The live coach still determines the score.

![Local example](Field-Preview.png)

## Evaluation

The frozen model learns smoothed first-order transition counts from eleven consecutive pairs, with one pseudo-count per lane. Its opening prior uses first-match lane frequencies. It receives the previous lane during the rematch. Both predictors lock before each move, using a shared tie draw. Only the ordinary predictor adapts during the rematch. No personal profile is saved. The comparison is unavailable during a private handoff.

| Synthetic rematch | Frozen correct | Live correct |
|---|---:|---:|
| Repeated cycle | 3,400 / 3,600 | 2,594 / 3,600 |
| Reversed cycle | 96 / 3,600 | 2,604 / 3,600 |
| Independent random moves | 1,147 / 3,600 | 1,206 / 3,600 |

300 seeded rounds per condition. Each training match cycles through three lanes. This test deliberately exposes overfitting. Real visitors may behave differently. No JetBrains usage or physical switch testing is claimed here.

## Reproduction

Run `python verify.py` with the project dependencies and CHROME_BIN pointing to Chromium. New browser checks cover 360, 768 and 1366 pixel widths.
