import { store } from "../store.js";

const categoryLabels = {
  discipline: "วินัย",
  focus: "โฟกัส",
  health: "สุขภาพ"
};

export function initChecklist() {
  const listEl = document.getElementById("checklist-container");
  const progressBar = document.getElementById("progress-bar");
  const progressText = document.getElementById("progress-text");
  const form = document.getElementById("add-habit-form");
  const input = document.getElementById("new-habit-input");
  const select = document.getElementById("new-habit-category");

  // ฟังก์ชันวาดรายการใหม่ทุกครั้งที่ข้อมูลเปลี่ยน
  function render() {
    const habits = store.state.habits;
    const completed = store.getTodayLog().completedHabits;

    // 1. คำนวณ % ความสำเร็จ
    const total = habits.length;
    const doneCount = completed.length;
    const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

    progressBar.style.width = `${percent}%`;
    progressText.textContent = `${percent}% (${doneCount}/${total})`;

    // 2. วาดรายการทีละข้อ
    listEl.innerHTML = "";
    habits.forEach((habit) => {
      const isDone = completed.includes(habit.id);

      const item = document.createElement("div");
      item.className = `habit-item ${isDone ? "done" : ""}`;
      item.innerHTML = `
        <div class="habit-left">
          <div class="custom-checkbox">${isDone ? "✓" : ""}</div>
          <div>
            <span class="habit-title">${habit.title}</span>
            <span class="habit-tag">${categoryLabels[habit.category] || "ทั่วไป"}</span>
          </div>
        </div>
        <button class="btn-delete" title="ลบรายการ">✕</button>
      `;

      // กดที่การ์ดเพื่อติ๊กถูก/ยกเลิก
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-delete")) return;
        store.toggleHabit(habit.id);
      });

      // กดปุ่มกากบาทเพื่อลบ
      item.querySelector(".btn-delete").addEventListener("click", () => {
        store.deleteHabit(habit.id);
      });

      listEl.appendChild(item);
    });
  }

  // รับค่าจากฟอร์มเพิ่มรายการใหม่
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    store.addHabit(input.value, select.value);
    input.value = "";
  });

  // ผูกให้ render ทำงานอัตโนมัติเมื่อ store มีการอัปเดต
  store.subscribe(render);
  render();
}
