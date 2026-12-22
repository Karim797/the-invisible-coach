# One decision, three layouts

Pick a missed call in the replay and play it again. The original layout comes first. The next two move the same target through the other lanes. See which picks followed the shape and which returned to the old lane.

## Which rule needs practice?

One miss in two SHIFT calls and one miss in eight MATCH calls deserve different drills. The coach considers how many attempts it saw, shows the evidence and opens practice on the lane that needs attention.

For each observed rule the posterior mean error estimate is (misses + 1) / (attempts + 2), using a Beta(1,1) prior. The highest estimate among rules with observed misses gets practice priority, with more observations breaking ties. The first target is placed in the highest-ranked missed lane. Clean rounds remain practice opportunities. Estimates describe this round only. Tests cover 5,150 combinations of sample size and miss count.

## Design choice

Short reflex games already work well at a booth. Here a player can test the exact error the audience just saw. The original call stays in memory. Practice cycles the lanes in randomized order and leaves ranked results intact. An identical cue can be memorized, so use a new round to assess transfer.

## Evidence and limits

The browser test answers hit, miss, hit on call seven. It checks all three target positions, the two-hit report and unchanged score, board and attempts. Input latency includes the browser and device. The test uses a simulated clock. No claim about lasting skill improvement.

## References

[Cloud9 rules](https://cloud9.devpost.com/rules) · [C9 Reflex Arena](https://devpost.com/software/c9-reflex-arena-cloud9-x-jetbrains-hackathon) · [Aimlabs](https://aimlabs.com/aimlabs)
