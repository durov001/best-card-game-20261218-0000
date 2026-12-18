[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/durov001/best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/durov001/best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

# FUSEDECK v6: every card is a lit bomb — hold +3 a turn, 4th turn it detonates on you −4. Captain Keg lights the giant keg herself: three powder lanes, a rival who commits face-down, 12 duels, 48 cards, 4 powder suits, 24 charms, 6 mills

**EVERY CARD IS A LIT BOMB.** Captain Keg stands over a giant POWDER keg,
match to its fuse — and your hand is five lit kegs, twin charges, mortars,
paper rockets, horns, mines and firework shells, every device carrying a
burning fuse. Place up to three a round across the **Powder Loft** (shelves
of stacked kegs under a lantern), the **Fuse Yard** (a trench of lit fuse
cord) and the **Keg Dock** (crane, barrels and moonlit water) — then draw
back to five. The cards you *don't* play keep burning: **+3 power a turn**,
fuse pips blackening, flame growing, fuse visibly shortening, until a card
held a fourth turn **detonates in your hand for 4**. Throw it small and
safe, or let it burn bigger while the oldest fuse starts shaking.

## How it plays

- **She commits first, face-down.** The rival lays three cards into the lanes
  as `??` — but the suit tell shows, and her intent panel reads her majority
  suit and heaviest lane, so you counter what you can see coming. Her empty
  lane gets an **INCOMING** 4th card (silhouette, suit and ~power shown)
  that lands at reveal, so no lane is ever a free dump.
- **Lanes pay the difference.** Reveal flips her cards; each lane compares
  totals and the loser takes the difference as damage, capped at 9.
- **Lane modifiers are real:** Powder Loft pays EMBER +1 each, Fuse Yard pays
  CHAIN +2 for a second card, Keg Dock pays +1 for every held (aged) card.
- **Counter wheel of powder:** EMBER cracks SALTPETRE cracks CHARCOAL cracks
  SULFUR cracks EMBER, +2 per cracking card — one charcoal / ember /
  saltpetre-cream / sulfur palette, suits told apart by shape and label.
  **Combos:** same-suit pair +3, twin values +2, run of three values +3.
- **Hint search** brute-forces your placements and nets **all three lanes**
  with the cap and the incoming card counted, in one exact line — cover
  state: `Twin Fuses → KEG DOCK: 16 + HELD 2 = 18 vs ~8 · NET +10` (the
  whole-board net behind it: LOFT +6 · YARD −5 · DOCK +9, capped, so it
  never sells overkill). The centre action strip draws the twist itself:
  FUSES BURN +3, a dashed fuse-cord arrow from the oldest card into its
  lane, BOOM −4 if held. Card power always splits base + burned in a badge
  bar (`7 + 9 BURNED`), the flame grows and the fuse shortens every turn,
  and the 4-segment fuse meter turns red on the last turn.
- **12 duels** through **6 powder mills** to THE FIRST FUSE, drafting one of
  three **charms** (24 in the data, all with real effects) after each win.
  **48 cards** (4 powder suits × 12 devices, 14 unique silhouettes) — counts
  asserted in code, logic tests run on load (`?test=1`).
- Keys: **1–5** select, **Q/W/E** place into a lane, **Enter** reveal,
  **H** hint, **U** undo. Clicking works too.

Open `game/index.html` in a desktop browser. No network, no build step —
display fonts are embedded subsets, all art is inline SVG.
