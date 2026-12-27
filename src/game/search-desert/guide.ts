// The words of Nefru the sphinx, who guides the player through Search Desert.
import type { Mission } from "./search";

const n = (x: number) => x.toLocaleString("en-US");
const tombs = (x: number) => `${n(x)} ${x === 1 ? "tomb" : "tombs"}`;

/** What Nefru the sphinx says about the latest move. */
export function guideLine(m: Mission): string {
  const last = m.openings[m.openings.length - 1];
  const left = m.hi - m.lo + 1;
  switch (m.event) {
    case "start":
      return `The scroll you want is number ${n(m.target)}. Scroll numbers only grow from left to right. Pick a tomb and spend a torch to open it.`;
    case "too-small":
      return `This scroll is ${n(last.value)}. You need ${n(m.target)}, which is bigger. Which side can't be hiding it?`;
    case "too-big":
      return `This scroll is ${n(last.value)}. You need ${n(m.target)}, which is smaller. Which side can't be hiding it?`;
    case "wrong-side":
      return `Stop! ${n(m.target)} is ${m.target > last.value ? "bigger" : "smaller"} than ${n(last.value)}, so it must lie to the ${m.target > last.value ? "right" : "left"}. Digging it back out cost you a torch. Bury the other side.`;
    case "buried": {
      const removed = last.removed ?? 0;
      const share = last.guaranteed / last.rangeSize;
      if (last.rangeSize > 6 && share < 0.25) {
        const middle = Math.ceil(last.rangeSize / 2);
        return removed > last.rangeSize / 2
          ? `Lucky! ${tombs(removed)} gone. Had the scroll been on the other side, you'd have removed only ${n(last.guaranteed)}. Which tomb never needs luck?`
          : `Only ${tombs(removed)} gone, and ${n(left)} remain. A different tomb could have removed about ${n(middle)}, whichever side the scroll was on.`;
      }
      if (left === 1) return "One tomb left. You know exactly where it is.";
      return `${tombs(removed)} buried with one torch. ${n(left)} remain.`;
    }
    case "won":
      return `Scroll ${n(m.target)}, in tomb ${n(m.targetIndex + 1)}. You found it.`;
    case "lost":
      return `Night has fallen. The scroll was in tomb ${n(m.targetIndex + 1)}.`;
  }
}

/** The lesson shown once the mission ends. */
export function lesson(m: Mission): string {
  const used = m.openings.length;
  if (m.phase === "won") {
    return m.openings.every((o) => o.guaranteed / o.rangeSize >= 0.4)
      ? `Each torch cut the desert in half. That is binary search, and it is why 10 torches are always enough for ${n(m.values.length)} tombs.`
      : `You made it in ${used}, with some luck. Open the middle every time and 10 torches are always enough, wherever the scroll is.`;
  }
  if (m.wrongSides > 0) {
    return `${m.wrongSides === 1 ? "One torch was" : `${m.wrongSides} torches were`} lost to burying the wrong side. If the scroll you open is too small, everything to its left is smaller still.`;
  }
  const weakest = m.openings.reduce((a, b) => (b.guaranteed / b.rangeSize < a.guaranteed / a.rangeSize ? b : a));
  return `Your weakest choice was tomb ${n(weakest.index + 1)}: with ${n(weakest.rangeSize)} tombs left, it was only sure to remove ${n(weakest.guaranteed)}. What if every torch removed half?`;
}
