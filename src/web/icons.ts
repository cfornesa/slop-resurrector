// Inline SVG icon set (no external files or data URLs; CSP default-src 'none').
export type IconName =
  | "key"
  | "repo"
  | "branch"
  | "checklist"
  | "run"
  | "report"
  | "item"
  | "number"
  | "prompt"
  | "status"
  | "history"
  | "coin"
  | "coins"
  | "shield"
  | "tick"
  | "cross"
  | "question"
  | "info"
  | "answer-allowed"
  | "answer-conditions"
  | "answer-not-allowed"
  | "answer-unclear"
  | "globe"
  | "lock";

const SVG_NS = "http://www.w3.org/2000/svg";

const ICON_BODY: Record<IconName, string> = {
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
  repo: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 18V5.5M6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 18.5"/>',
  branch: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M18 8.5c0 4-6 3-12 7"/>',
  checklist: '<path d="M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11"/>',
  run: '<polygon points="6,4 20,12 6,20"/>',
  report: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
  item: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h4"/>',
  number: '<path d="M9 4 7 20M17 4l-2 16M4 9h16M3 15h16"/>',
  prompt: '<path d="M4 6h16v12H9l-5 4z"/><path d="M8 11h8M8 14h5"/>',
  status: '<path d="M4 19V5M4 19h16"/><path d="M8 15v-3M13 15V8M18 15v-5"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  coin: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/>',
  coins: '<ellipse cx="9" cy="7" rx="5.5" ry="2.2"/><path d="M3.5 7v4c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2V7"/><path d="M3.5 11v4c0 1.2 2.5 2.2 5.5 2.2 1.2 0 2.3-.2 3.2-.5"/><ellipse cx="15" cy="13" rx="5.5" ry="2.2"/><path d="M9.5 13v4c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2v-4"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6z"/>',
  tick: '<path d="m5 12 5 5 9-10"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  question: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 2.5"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 .3c0 1.5-2.5 2-2.5 3.7M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/>',
  "answer-allowed": '<circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 2.8 2.8L16.5 9"/>',
  "answer-conditions": '<circle cx="12" cy="12" r="9.5"/><path d="m7.5 9.5 2 2 3.5-3.5M8 15h8"/>',
  "answer-not-allowed": '<polygon points="8,2.5 16,2.5 21.5,8 21.5,16 16,21.5 8,21.5 2.5,16 2.5,8"/><path d="m9 9 6 6M15 9l-6 6"/>',
  "answer-unclear": '<circle cx="12" cy="12" r="9.5" stroke-dasharray="3.2 2.4"/><path d="M9.3 9.2a2.7 2.7 0 0 1 5.4.4c0 1.7-2.7 2.2-2.7 3.9M12 17.2h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};

export function svgIcon(name: IconName, className = "icon"): SVGSVGElement {
  const tpl = document.createElement("template");
  tpl.innerHTML = `<svg xmlns="${SVG_NS}" class="${className}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_BODY[name]}</svg>`;
  return tpl.content.firstElementChild as SVGSVGElement;
}

export function badgeShield(state: "passed" | "dashed" | "cross", level = 0): SVGSVGElement {
  const tpl = document.createElement("template");
  if (state === "passed") {
    const safeLevel = Math.max(0, Math.min(3, level));
    const pips = [0, 1, 2].map(i => {
      const cx = 14 + i * 6;
      const filled = i < safeLevel;
      return `<circle cx="${cx}" cy="21" r="2.1" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.5"/>`;
    }).join("");
    tpl.innerHTML = `<svg xmlns="${SVG_NS}" class="badge-shield badge-shield-passed" width="40" height="44" viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M20 3 6 8.5v11.5c0 9.6 5.8 17.5 14 20.8 8.2-3.3 14-11.2 14-20.8V8.5z" fill="var(--reward-line)" fill-opacity="0.22" stroke="var(--reward-line)" stroke-width="2.2" stroke-linejoin="round"/><path d="m14.5 13 4 4 7.5-7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>${pips}</svg>`;
  } else if (state === "cross") {
    tpl.innerHTML = `<svg xmlns="${SVG_NS}" class="badge-shield badge-shield-cross" width="40" height="44" viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M20 3 6 8.5v11.5c0 9.6 5.8 17.5 14 20.8 8.2-3.3 14-11.2 14-20.8V8.5z" stroke="var(--danger)" stroke-width="2" stroke-dasharray="4 3" stroke-linejoin="round"/><path d="m14 15 12 12M26 15 14 27" stroke="var(--danger)" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  } else {
    tpl.innerHTML = `<svg xmlns="${SVG_NS}" class="badge-shield badge-shield-dashed" width="40" height="44" viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M20 3 6 8.5v11.5c0 9.6 5.8 17.5 14 20.8 8.2-3.3 14-11.2 14-20.8V8.5z" stroke="var(--unsure)" stroke-width="2" stroke-dasharray="4 3" stroke-linejoin="round"/><path d="M16 17.5a4 4 0 0 1 8 .5c0 2.5-4 3.2-4 5.5M20 27.5h.01" stroke="var(--unsure)" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  }
  return tpl.content.firstElementChild as SVGSVGElement;
}
