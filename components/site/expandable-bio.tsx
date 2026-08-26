"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ExpandableBioParts } from "@/lib/expandable-bio";

// Matches the exact prose wrapper the original bios rendered inside.
const PROSE =
  "prose prose-lg max-w-none text-ink-soft prose-p:text-ink-soft prose-a:text-green";

const DOTS = ' <span class="more-text-dots" aria-hidden="true">…</span>';

/**
 * Progressive-disclosure bio: an always-visible preview plus a remainder that slides open.
 *
 * Rewritten 2026-08-25 after the toggle was reported as jarring and disorienting. Four
 * things were wrong, and the layout one mattered most:
 *
 * 1. LAYOUT (fixed in block-renderer.tsx, not here). The row used `items-center`, so the
 *    text re-centred as it grew: everything the reader was looking at moved UP by half the
 *    growth while the photo drifted DOWN. Now `items-start`, so nothing above the
 *    expansion point moves at all.
 *
 * 2. EASING. `easeInOut` is ease-in for its first half: ~80ms of near-stillness after the
 *    click, then a lurch, then a dead stop. That shape, not the duration, is what read as
 *    jarring. Now M3 emphasized-decelerate opening / emphasized-accelerate closing.
 *
 * 3. TECHNIQUE. Motion animated `height: auto` by measuring the panel in pixels. A measured
 *    height is wrong if it is taken mid font-swap, and this site loads Poppins + Lato at a
 *    118.75% root size for an audience that zooms. `grid-template-rows: 0fr -> 1fr` never
 *    measures, so it is correct at any zoom or font state. Baseline Widely available since
 *    2025-04-27 and verified animating in Chromium, Firefox and WebKit. Dropping
 *    `motion/react` here also removes it from the client bundle entirely: this component
 *    was its only importer in the whole project.
 *
 * 4. `inert` BROKE THE ONE THING ITS COMMENT CLAIMED. The old comment said the remainder
 *    "remains in the HTML for search/Ctrl-F", but inert elements are explicitly excluded
 *    from find-in-page and from text selection. Someone scanning /team for "EMDR" or
 *    "Spanish" across nine clinicians found nothing. All six bios contain zero links or
 *    other focusable children, so inert was protecting nothing. Removed.
 *    (`hidden="until-found"` would be the textbook answer and does NOT work here: React
 *    serialises `hidden` as a boolean, so any value renders as plain `hidden=""`.)
 *
 * Deliberate deviation from 1:1 Divi fidelity, called out because CLAUDE.md asks for it:
 * the original jQuery `slideToggle` ran 400ms both ways. Motion guidance is consistent that
 * 400ms is the ceiling for large movement and that exits should be shorter than entrances.
 * The rule is about layout and visual design, not motion timing.
 *
 * TIMING SPLIT, and why the two halves differ so much. The box opens in 350ms; the text
 * fades up over 500ms after a 120ms delay, finishing ~270ms after the box has settled.
 * That lag is the "reveal" and it is deliberately carried by OPACITY rather than height:
 * opacity is compositor-only and generates no layout shift, whereas every frame of a height
 * change emits its own layout-shift entry. Those frames are only excluded from CLS while
 * they fall inside the 500ms input-exclusion window after the click, so stretching the
 * HEIGHT to get the same feel would start counting against the metric. Collapse stays
 * brisk (220ms / 150ms): exits need less attention than the next task.
 */

/** M3 emphasized-decelerate. Steep front end, so a long bio still feels immediate. */
const OPEN_ROWS = "grid-rows-[1fr] duration-[350ms] ease-[cubic-bezier(0.05,0.7,0.1,1)]";
/** M3 emphasized-accelerate, ~0.7x the open duration: exits need less attention. */
const CLOSE_ROWS = "grid-rows-[0fr] duration-[220ms] ease-[cubic-bezier(0.3,0,0.8,0.15)]";

export function ExpandableBio({
  visibleInner,
  hiddenInner,
  name,
}: ExpandableBioParts & { name?: string }) {
  const [open, setOpen] = useState(false);
  const regionId = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const label = open ? "Show Less" : "Read More";

  /**
   * NOT DONE: holding the button still on collapse.
   *
   * Collapsing pulls the button up by the full height of the remainder, so the control the
   * reader just pressed leaves from under their cursor. I built the usual fix (capture the
   * button's viewport position on click, restore it once the row has collapsed) and could
   * not make it hold. Measured on /team, bio ~480px tall:
   *
   *   no correction                       button moved -960px
   *   correct once on transitionend       -480px  (half, then the browser moved it again)
   *   ... deferred two frames             -480px
   *   ... absolute target, not scrollBy   -480px
   *   ... re-asserted over six frames     -480px
   *
   * The cause is that layout is still settling well past `transitionend`: with the scroll
   * suppressed, the computed target was identical on all six frames and the button then
   * moved another 480px AFTER the loop finished. Note also that scrollY rose by 480 during
   * the collapse on its own, which I could not attribute, and which may be a headless
   * artifact rather than real browser behaviour.
   *
   * Shipping a half-working correction is worse than none: it is subtle code whose comment
   * would claim something untrue. Left out deliberately. Anyone picking this up should test
   * in a real browser first to establish whether the -960px is even reproducible there.
   */

  return (
    <div>
      <div className={PROSE}>
        <p dangerouslySetInnerHTML={{ __html: visibleInner + (open ? "" : DOTS) }} />

        {/* The grid container animates its track; the child clips. Two elements minimum. */}
        <div
          id={regionId}
          className={`grid transition-[grid-template-rows] motion-reduce:transition-none ${
            open ? OPEN_ROWS : CLOSE_ROWS
          }`}
        >
          {/* `min-h-0` AND `overflow-hidden`: with neither, a grid item's automatic minimum
              size pins the track to content height and it never collapses, identically in
              all three engines. */}
          <div
            className={`min-h-0 overflow-hidden transition-opacity motion-reduce:transition-none ${
              open
              ? "opacity-100 delay-[120ms] duration-[500ms] ease-out"
              : "opacity-0 duration-150 ease-out"
            }`}
          >
            {/* Padding lives on a third div so it is clipped rather than holding the track open. */}
            <div
              className="pt-5 [&>:first-child]:mt-0 [&>:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: hiddenInner }}
            />
          </div>
        </div>
      </div>

      <Button
        ref={btnRef}
        type="button"
        variant="solid"
        size="md"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={regionId}
        className="mt-4"
      >
        {label}
        {/* A visually-hidden suffix rather than aria-label: it composes with the visible
            text instead of replacing it, and it still translates on the Spanish pages,
            which an aria-label would not. */}
        {name && <span className="sr-only"> about {name}</span>}
        <ChevronDown
          className={`size-5 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </Button>
    </div>
  );
}
