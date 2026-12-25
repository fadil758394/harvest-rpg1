/**
 * Kontrol sentuh mobile (Analog Joystick + Tombol AKSI)
 * untuk dimainkan nyaman di HP maupun tablet.
 */
export const touchInput = {
  x: 0,
  y: 0,
  active: false,
};

export function initTouchControls({ onAction, onAttack, onInventory, onQuickEat } = {}) {
  const stick = document.getElementById("analog-stick");
  const knob = document.getElementById("analog-knob");
  const btnAction = document.getElementById("btn-touch-action");
  const btnAttack = document.getElementById("btn-touch-attack");
  const btnInv = document.getElementById("btn-touch-inv");
  const btnEat = document.getElementById("btn-touch-eat");

  let activePointerId = null;

  function resetStick() {
    activePointerId = null;
    touchInput.x = 0;
    touchInput.y = 0;
    touchInput.active = false;
    if (knob) {
      knob.style.transform = "translate(-50%, -50%)";
    }
  }

  function updateFromPointer(clientX, clientY) {
    if (!stick) return;
    const rect = stick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    if (knob) {
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    }

    const deadzone = 8;
    if (dist < deadzone) {
      touchInput.x = 0;
      touchInput.y = 0;
      touchInput.active = false;
    } else {
      touchInput.x = dx / maxR;
      touchInput.y = dy / maxR;
      touchInput.active = true;
    }
  }

  if (stick) {
    stick.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      activePointerId = e.pointerId;
      stick.setPointerCapture?.(e.pointerId);
      updateFromPointer(e.clientX, e.clientY);
    });

    stick.addEventListener("pointermove", (e) => {
      if (e.pointerId !== activePointerId) return;
      e.preventDefault();
      updateFromPointer(e.clientX, e.clientY);
    });

    stick.addEventListener("pointerup", (e) => {
      if (e.pointerId === activePointerId) resetStick();
    });
    stick.addEventListener("pointercancel", (e) => {
      if (e.pointerId === activePointerId) resetStick();
    });
  }

  if (btnAction && onAction) {
    btnAction.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onAction();
    });
  }

  if (btnAttack && onAttack) {
    btnAttack.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onAttack();
    });
  }

  if (btnInv && onInventory) {
    btnInv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onInventory();
    });
  }

  if (btnEat && onQuickEat) {
    btnEat.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onQuickEat();
    });
  }
}
