import { store } from "../store.js";

const categoryLabels = {
  discipline: "วินัย",
  focus: "โฟกัส / เรียน",
  health: "สุขภาพ"
};

const RING_CIRCUMFERENCE = 238.76; // 2 * Math.PI * 38

export function initChecklist() {
  const listEl = document.getElementById("checklist-container");
  const ringCircle = document.getElementById("progress-ring-circle");
  const progressText = document.getElementById("progress-text");
  const completedRatio = document.getElementById("completed-ratio");
  const form = document.getElementById("add-habit-form");
  const input = document.getElementById("new-habit-input");
  const catPills = document.querySelectorAll(".cat-pill");

  let selectedCategory = "discipline";

  // จัดการปุ่มเลือกหมวดหมู่แบบ Pill
  catPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      catPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedCategory = pill.dataset.cat;
    });
  });

  function render() {
    const habits = store.state.habits;
    const completed = store.getTodayLog().completedHabits;

    // 1. คำนวณวงแหวนเปอร์เซ็นต์
    const total = habits.length;
    const doneCount = completed.length;
    const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

    const offset = RING_CIRCUMFERENCE - (percent / 100) * RING_CIRCUMFERENCE;
    ringCircle.style.strokeDashoffset = offset;
    progressText.textContent = `${percent}%`;
    completedRatio.textContent = `${doneCount}/${total}`;

    // 2. วาดรายการ Checklist
    listEl.innerHTML = "";
    habits.forEach((habit) => {
      const isDone = completed.includes(habit.id);

      const item = document.createElement("div");
      item.className = `habit-item ${isDone ? "done" : ""}`;
      item.innerHTML = `
        <div class="habit-left">
          <div class="custom-checkbox">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="habit-content">
            <span class="habit-title">${habit.title}</span>
            <div class="habit-meta">
              <span class="cat-dot ${habit.category}"></span>
              <span>${categoryLabels[habit.category] || "ทั่วไป"}</span>
            </div>
          </div>
        </div>
        <button class="btn-delete" title="ลบรายการ">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;

      item.addEventListener("click", (e) => {
        if (e.target.closest(".btn-delete")) return;
        store.toggleHabit(habit.id);
      });

      item.querySelector(".btn-delete").addEventListener("click", () => {
        store.deleteHabit(habit.id);
      });

      listEl.appendChild(item);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    store.addHabit(input.value, selectedCategory);
    input.value = "";
  });

  store.subscribe(render);
  render();
}
