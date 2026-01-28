document.addEventListener("DOMContentLoaded", () => {
  console.log("Habit tracker loaded");

  /* =====================
     STATE
  ====================== */
  let currentDate = new Date();

  let state = {
    habits: []
  };

  /* =====================
     HELPERS
  ====================== */
  function getDaysInMonth(date = currentDate) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }

  function getStorageKey(date = currentDate) {
    return `monthlyHabits_${date.getFullYear()}_${date.getMonth()}`;
  }

  /* =====================
     STORAGE
  ====================== */
  function loadMonth() {
    const key = getStorageKey();
    const saved = JSON.parse(localStorage.getItem(key));

    if (saved && Array.isArray(saved.habits)) {
      state = saved;
    } else {
      state = { habits: [] };
    }
  }

  function save() {
    const key = getStorageKey();
    localStorage.setItem(key, JSON.stringify(state));
  }

  /* =====================
     DOM REFERENCES
  ====================== */
  const tbody = document.getElementById("habitTableBody");
  const input = document.querySelector(".add-habit-row input");
  const addBtn = document.querySelector(".add-habit-row button");
  const timelineEl = document.querySelector(".timeline-month");

  if (!tbody || !input || !addBtn) {
    console.error("HTML structure mismatch", { tbody, input, addBtn });
  }


  /* =====================
     MONTH NAVIGATION
  ====================== */
  document.querySelector(".prev")?.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    loadMonth();
    updateTimeline();
    render();
  });

  document.querySelector(".next")?.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    loadMonth();
    updateTimeline();
    render();
  });

  /* =====================
     TIMELINE
  ====================== */
  function updateTimeline() {
    if (!timelineEl) return;

    const months = [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Sep","Oct","Nov","Dec"
    ];

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const lastDay = getDaysInMonth();

    timelineEl.textContent =
      `${months[month]} 1, ${year} – ${months[month]} ${lastDay}, ${year}`;
  }

  /* =====================
     RENDER TABLE
  ====================== */
  function render() {
    tbody.innerHTML = "";
    const DAYS = getDaysInMonth();

    state.habits.forEach((habit, hIndex) => {
      const tr = document.createElement("tr");

      const nameTd = document.createElement("td");
      nameTd.innerHTML = `
        <span>${habit.name}</span>
        <button class="remove-habit">✕</button>
      `;
      tr.appendChild(nameTd);

      let total = 0;
      let streak = 0;
      let tempStreak = 0;

      for (let d = 0; d < DAYS; d++) {
        const td = document.createElement("td");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = habit.checks[d] || false;

        cb.addEventListener("change", () => {
          habit.checks[d] = cb.checked;
          save();
          render();
        });

        if (cb.checked) {
          total++;
          tempStreak++;
          streak = Math.max(streak, tempStreak);
        } else {
          tempStreak = 0;
        }

        td.appendChild(cb);
        tr.appendChild(td);
      }

      tr.appendChild(makeCell(total));
      tr.appendChild(makeCell(streak));
      tr.appendChild(makeCell(Math.round((total / DAYS) * 100) + "%"));

      nameTd.querySelector(".remove-habit").onclick = () => {
        state.habits.splice(hIndex, 1);
        save();
        render();
      };

      tbody.appendChild(tr);
    });

    renderCompletion();
    renderTopHabits();
  }

  function makeCell(text) {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
  }

  /* =====================
     COMPLETION BARS
  ====================== */
  function renderCompletion() {
    const DAYS = getDaysInMonth();
    const completedText = document.querySelector(".completed-value");
    const dayBars = document.querySelectorAll(".day-bar");

    let totalDone = 0;
    const daily = Array(DAYS).fill(0);

    state.habits.forEach(habit => {
      habit.checks.forEach((checked, d) => {
        if (checked && d < DAYS) {
          totalDone++;
          daily[d]++;
        }
      });
    });

    const possible = state.habits.length * DAYS;
    completedText.textContent = `${totalDone} out of ${possible}`;

    dayBars.forEach((dayBar, i) => {
      if (i >= DAYS) {
        dayBar.style.display = "none";
        return;
      }

      dayBar.style.display = "flex";
      const bar = dayBar.querySelector(".bar");
      const value = dayBar.querySelector(".bar-value");

      const percent =
        state.habits.length === 0 ? 0 : (daily[i] / state.habits.length) * 100;

      bar.style.height = percent + "%";
      value.textContent = daily[i];
    });
  }

  /* =====================
     TOP HABITS
  ====================== */
  function renderTopHabits() {
    const list = document.querySelector(".top-habits-list");
    if (!list) return;

    list.innerHTML = "";

    const ranked = state.habits
      .map(h => ({
        name: h.name,
        total: h.checks.filter(Boolean).length
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 3);

    ranked.forEach(habit => {
      const li = document.createElement("li");
      li.textContent = `🌸 ${habit.name}`;
      list.appendChild(li);
    });
  }

  /* =====================
     ADD HABIT
  ====================== */
  addBtn.addEventListener("click", () => {
    const name = input.value.trim();
    if (!name) return;

    state.habits.push({
      name,
      checks: Array(getDaysInMonth()).fill(false)
    });

    input.value = "";
    save();
    render();
  });

  /* =====================
     INIT
  ====================== */
  loadMonth();
  updateTimeline();
  render();
});
