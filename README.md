# The Invisible Coach

## Can your last match beat you?

Choose **Can you outsmart the coach?** and finish twelve moves. Select **Face your own pattern**. The second round compares a model fitted to your first match with the live coach on identical moves. The pink squares mark catches by your first match. The live coach still determines the score.

[Evaluation and limitations](Evaluation.md)

![Local demonstration](Field-Preview.png)

## Play twelve moves with one button

Open the prediction challenge and choose **One-button play**. A highlight scans the lanes every 0.9, 1.6 or 3 seconds. Tap the same large button or press Space whenever your lane lights up. The prediction stays locked. Stop scanning to return to direct picks.

[Research and test scope](Field-Review.md)

## Counterfactual replay · one decision, a different trajectory

In a completed ordinary free-play match, open **Rewind one decision · what if?**. Change one of the twelve moves, or explore all 24 alternatives. The predictor replays the downstream history using the original recorded random draws so the comparison is controlled. See which future guesses change and how many extra escapes are possible while keeping later player moves fixed. The actual score never changes.

[RC26 measurements, tests and limitations](Advanced-Upgrade.md).

![RC26 local feature preview](Advanced-Preview.png)

## Can you beat a model that adapts?

In **Solo duel**, the predictor blends the existing Markov model with a recent-direction expert, reweighting them using completed turns only. After the reversal the result compares the adaptive model with the original model against the exact same sequence. Tap any completed turn to see the prediction weights and the original guess. Ordinary free-play and friend handoff still use the original model.

[Competition candidate tests and measurements](Competition-Upgrade.md).

![Local solo duel result and original-model comparison](Competition-Preview.png)

## Who recovered first?

Play Solo duel. After the reversal, the results show the first turn on which each side finished two correct guesses in a row. A player who scored less overall can still win this comparison. None means no such streak was completed.

## Who read the reversal first?

Finish Solo duel and select **Review the reversal**. Compare points from the first reversed move through the end of the game, even when the overall winner lost that stretch.

## Play against the model on your own

Open **Can you outsmart the coach?** and press **Solo duel** before your first move. Predict the next lane from the moves revealed so far. The generated player reverses direction once. Neither the player nor the predictor gets the reversal time in advance. Review who adapted on the next turn.

## Can a friend beat the same model?

Have a friend look away while you play twelve moves. Choose **Pass to a friend** after turn twelve. They predict each move with only earlier moves revealed. Compare both scores and tap a turn to see who spotted a pattern break. This is a local honor-system game.

![Can a friend beat the same model?](Edge-360.png)

Can a machine learn your next move before you make it? A visitor has twelve turns to escape eight predictions. Each guess is made from the previous moves. The reveal shows what the opponent saw.

## Run locally

Use Python 3.12 from the project folder.

```sh
python -m http.server 8010 --bind 127.0.0.1
```

Open [the local app](http://127.0.0.1:8010/).

## Outsmart the coach

Open **Can you outsmart the coach?** Play 1, 2, 3 twice. Change the pattern. Select an earlier turn to inspect its model weights. Finish twelve turns and start a fresh match. The solo reaction arena and local tournament are separate modes.

![Example on a narrow screen](Demo20-360.png)

## How it works

The opponent blends order-zero through order-three Markov predictions using add-one smoothing. Longer suffixes get more weight with repeated evidence. The plotted values are model weights for the previous turn. Random ties can change the outcome. The game makes its prediction in local memory before each move. This is a casual booth game with no anti-tampering guarantee. Tests cover all 729 six-turn histories, a repeating pattern, keyboard play, restart and review.

## Verification

See [local test results](Verification.txt) and [setup, deployment and other modes](Reference.md). Run `python verify.py` with the documented dependencies installed.

Check the booth keyboard and phone. Record the JetBrains tool actually used. Share the playable demo and a public repository with a visible open-source license when authorized.

[Design notes](Design.md) · [Demo outline](Recording.md) · [Project description](Devpost.md)
