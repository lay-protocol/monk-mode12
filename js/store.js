const STORAGE_KEY = "monk_mode_data_v1";

// ฟังก์ชันดึงวันที่ปัจจุบันตามเวลาไทย (YYYY-MM-DD) ป้องกันปัญหาเวลาข้ามวันคลาดเคลื่อน
export function getTodayKey() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().split("T")[0];
}

const defaultState = {
  settings: {
    startDate: getTodayKey(),
    targetDays: 30
  },
  habits: [
    { id: "h1", title: "นอนพักผ่อนให้ครบ 8-9 ชม.", category: "health" },
    { id: "h2", title: "Deep Work / โฟกัสงานสำคัญ 2 ชม.", category: "focus" },
    { id: "h3", title: "ออกกำลังกาย / ขยับร่างกาย", category: "health" },
    { id: "h4", title: "งดไถโซเชียลไร้สาระ", category: "discipline" }
  ],
  logs: {}
};

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = [];
  }

  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    try {
      return JSON.parse(raw);
    } catch {
      return structuredClone(defaultState);
    }
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
  }

  // ระบบ Subscribe ให้โมดูลอื่นรอรับแจ้งเตือนเมื่อข้อมูลเปลี่ยน
  subscribe(listener) {
    this.listeners.push(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.state));
  }

  getTodayLog() {
    const today = getTodayKey();
    if (!this.state.logs[today]) {
      this.state.logs[today] = { completedHabits: [], focusMinutes: 0, note: "" };
    }
    return this.state.logs[today];
  }

  toggleHabit(habitId) {
    const log = this.getTodayLog();
    const index = log.completedHabits.indexOf(habitId);
    if (index === -1) {
      log.completedHabits.push(habitId);
    } else {
      log.completedHabits.splice(index, 1);
    }
    this.save();
  }

  addHabit(title, category) {
    const newHabit = {
      id: "h_" + Date.now(),
      title: title.trim(),
      category
    };
    this.state.habits.push(newHabit);
    this.save();
  }

  deleteHabit(habitId) {
    this.state.habits = this.state.habits.filter((h) => h.id !== habitId);
    // ลบออกจากบันทึกวันนี้ด้วยเพื่อไม่ให้ % เพี้ยน
    const log = this.getTodayLog();
    log.completedHabits = log.completedHabits.filter((id) => id !== habitId);
    this.save();
  }
}

export const store = new Store();
