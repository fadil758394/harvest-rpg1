import { store } from "../state/gameState.js";

/**
 * Kotak Dialog NPC (memakai styling #dialogue-box dari style.css).
 */
export function closeDialogue() {
  document.getElementById("dialogue-box")?.classList.add("hidden");
  if (store.activeModal === "dialogue") {
    store.activeModal = null;
  }
}

export function openDialogue(speaker, text, choices = [], closeOtherModals = null) {
  closeOtherModals?.();
  store.activeModal = "dialogue";

  const box = document.getElementById("dialogue-box");
  const speakerEl = document.getElementById("dlg-speaker");
  const textEl = document.getElementById("dlg-text");
  const choicesEl = document.getElementById("dlg-choices");
  if (!box || !speakerEl || !textEl || !choicesEl) return;

  speakerEl.textContent = speaker;
  textEl.textContent = text;
  choicesEl.innerHTML = "";

  choices.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `action-btn ${c.cls || ""}`;
    btn.textContent = c.label;
    btn.disabled = !!c.disabled;
    btn.addEventListener("click", () => {
      if (c.onClick) c.onClick();
    });
    choicesEl.appendChild(btn);
  });

  box.classList.remove("hidden");
}
