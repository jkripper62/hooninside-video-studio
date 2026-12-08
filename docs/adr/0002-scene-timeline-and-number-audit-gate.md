# Scene-Based Timeline with Scoped AI Edit and Number Audit Gate

We will model editing around a single-row **Scene Timeline** paired with **Scoped AI Edit** (modifying only the selected **Scene**) and a mandatory **Number Audit Gate** before **Render**, rather than a multi-track NLE or unconstrained full-episode AI regeneration.

## Considered Options

- **Multi-Track NLE Timeline (Premiere/CapCut style)**: Maximum manual control, but creates a steep learning curve for daily newsroom staff and slows routine 5-minute broadcasts.
- **One-Click Full-Episode AI Regeneration**: Fast, but risks silently mutating previously verified **Numeric Facts** in unrelated **Scenes** whenever staff ask for a tweak.

## Consequences

- Newsroom staff can safely refine one **Scene** via natural-language Thai prompts or direct form fields without breaking adjacent **Scenes**.
- Every **Numeric Fact** is surfaced with a 3-second audio jump button and optional **Source Script** comparison; **Render** remains locked until all items are verified (auto-unlocked when an **Episode** contains zero **Numeric Facts**).
