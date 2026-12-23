# The Invisible Coach

## Counterfactual replay · one decision, a different trajectory

In a completed ordinary free-play match, open **Rewind one decision · what if?**. Change one of the twelve moves, or explore all 24 alternatives. The predictor replays the downstream history using the original recorded random draws so the comparison is controlled. See which future guesses change and how many extra escapes are possible while keeping later player moves fixed. The actual score never changes.

[RC26 measurements, tests and limitations](Advanced-Upgrade.md).

## Can you beat a model that adapts?

In **Solo duel**, the predictor blends the existing Markov model with a recent-direction expert, reweighting them using completed turns only. After the reversal the result compares the adaptive model with the original model against the exact same sequence. Tap any completed turn to see the prediction weights and the original guess. Ordinary free-play and friend handoff still use the original model. See [the synthetic benchmark](Competition-Upgrade.md) for its gains and limitations.

## Who recovered first?

Play Solo duel. After the reversal, the results show the first turn on which each side finished two correct guesses in a row. A player who scored less overall can still win this comparison. None means no such streak was completed.

## Who read the reversal first?

Finish Solo duel and select **Review the reversal**. Compare points from the first reversed move through the end of the game, even when the overall winner lost that stretch.

## Play against the model on your own

Open **Can you outsmart the coach?** and press **Solo duel** before your first move. Predict the next lane from the moves revealed so far. The generated player reverses direction once. Neither the player nor the predictor gets the reversal time in advance. Review who adapted on the next turn.

## Can a friend beat the same model?

Have a friend look away while you play twelve moves. Choose **Pass to a friend** after turn twelve. They predict each move with only earlier moves revealed. Compare both scores and tap a turn to see who spotted a pattern break. This is a local honor-system game.

Can a machine learn your next move before you make it? A visitor has twelve turns to escape eight predictions. Each guess is made from the previous moves. The reveal shows what the opponent saw.

## Outsmart the coach

Open **Can you outsmart the coach?** Play 1, 2, 3 twice. Change the pattern. Select an earlier turn to inspect its model weights. Finish twelve turns and start a fresh match. The solo reaction arena and local tournament are separate modes.

## Which rule needs practice?

One miss in two SHIFT calls and one miss in eight MATCH calls deserve different drills. The coach considers how many attempts it saw, shows the evidence and opens practice on the lane that needs attention.


## One decision, three layouts

Pick a missed call in the replay and play it again. The original layout comes first. The next two move the same target through the other lanes. See which picks followed the shape and which returned to the old lane.

## A game for a crowded booth

Players have 45 seconds to match a shape. When SHIFT appears they must select the next shape in the cycle. The simple rule lets a visitor start quickly, while a late switch rewards attention.

## Replay the mistake

After a solo round the replay opens at the first miss, or the first call in a clean round. Each entry reconstructs the cue, expected lane, selected shape, reaction time and points. If a player matched the visible cue during SHIFT, the coach explains that specific mistake. A drill rearranges the lanes. In a sequential duel, the replay remains unavailable during the handoff to player two.

## How it works

Kotlin generates balanced sets for duels. The browser records per-call events in memory. A same-keyboard race and spectator view support booth play. Timings reflect the local device and input hardware. The review explains a recorded response without inferring the player's intent.

## Test limits

The browser test answers hit, miss, hit on call seven. It checks all three target positions, the two-hit report and unchanged score, board and attempts. Input latency includes the browser and device. The test uses a simulated clock. No claim about lasting skill improvement.
