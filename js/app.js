import { store, getTodayKey } from "./store.js";
import { initChecklist } from "./modules/checklist.js";

function initHeader() {
  const dateLabel = document.getElementById("current-date-label");
  const dayCounter = document.getElementById("day-counter");

  // แสดงวันที่ภาษาไทย
  const todayObj = new Date();
  dateLabel.textContent = todayObj.toLocaleDateString("th-TH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  // คำนวณว่าอยู่ Day ที่เท่าไหร่ของรอบ
  const start = new Date(store.state.settings.startDate);
  const current = new Date(getTodayKey());
  const diffDays = Math.floor((current - start) / (1000 * 60 * 60 * 24)) + 1;
  dayCounter.textContent = `DAY ${Math.max(1, diffDays)} / ${store.state.settings.targetDays}`;
}

function initTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const sections = document.querySelectorAll(".view-section");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      sections.forEach((s) => s.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(btn.dataset.target).classList.add("active");
    });
  });
}

// เริ่มทำงานทุกระบบ
document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initTabs();
  initChecklist();
});
