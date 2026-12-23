# Play twelve moves with one button

At an event booth, precise taps on three separate targets can be a barrier. One-button play gives visitors another way to complete an ordinary match. A held key is ignored after the first press. Scanning stops when leaving the page, finishing the match or handing the device to another player.

Open the prediction challenge and choose **One-button play**. A highlight scans the lanes every 0.9, 1.6 or 3 seconds. Tap the same large button or press Space whenever your lane lights up. The prediction stays locked. Stop scanning to return to direct picks.

## Design references

[Cloud9 category 3](https://cloud9.devpost.com/rules) concerns a playable event game. [Xbox input guidance](https://learn.microsoft.com/en-my/gaming/accessibility/xbox-accessibility-guidelines/107) and [Apple’s switch scanning settings](https://support.apple.com/en-mide/guide/iphone/iph400b2f114/27/ios/27) informed the alternative control and selectable timing.

## Recording cue

Show one finger on Space. “Can I beat a prediction model with one button?” Capture the lane highlight moving, a selection and the immediate forecast reveal. Cut to the real match result, then show the rewind.

## Validation and limits

Browser checks cover a timed second-lane choice, held key, stop and resume, all 12 turns and exit/reopen. No physical accessibility switch or visitor study. This review did not use JetBrains software. Document genuine JetBrains work separately before entering. Run `python verify.py` with the project dependencies and CHROME_BIN set to the local Chromium executable.
