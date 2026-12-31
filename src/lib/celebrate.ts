/**
 * A small, self-contained success celebration: a green tick pops in with a
 * ring ripple and a burst of confetti, then cleans itself up. No React, no
 * dependencies — safe to call from any client code path.
 */

let last = 0;

const COLORS = ["#10b981", "#6366f1", "#f59e0b", "#ec4899", "#0ea5e9", "#22c55e"];

export function celebrate() {
  if (typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const now = Date.now();
  if (now - last < 2500) return; // don't stack bursts on multi-file downloads
  last = now;

  const root = document.createElement("div");
  root.className = "ft-celebrate";
  root.setAttribute("aria-hidden", "true");

  // tick + ring
  const tick = document.createElement("div");
  tick.className = "ft-celebrate-tick";
  tick.innerHTML =
    '<svg viewBox="0 0 52 52" width="34" height="34"><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M14 27l8 8 16-18" class="ft-celebrate-path"/></svg>';
  const ring = document.createElement("div");
  ring.className = "ft-celebrate-ring";
  root.appendChild(ring);
  root.appendChild(tick);

  // confetti burst
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("i");
    const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 70 + Math.random() * 60;
    p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(angle) * dist - 30}px`);
    p.style.setProperty("--rot", `${Math.random() * 540 - 270}deg`);
    p.style.background = COLORS[i % COLORS.length];
    p.style.width = p.style.height = `${5 + Math.random() * 5}px`;
    p.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    p.style.animationDelay = `${Math.random() * 0.08}s`;
    root.appendChild(p);
  }

  document.body.appendChild(root);
  setTimeout(() => root.remove(), 1400);
}
