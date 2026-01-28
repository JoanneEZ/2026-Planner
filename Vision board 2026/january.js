document.addEventListener("DOMContentLoaded", () => {

  /* =========================
     STORAGE
  ========================== */
  let weeklyTasks = (() => {
    const stored = localStorage.getItem("weeklyTasks");
    try {
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  })();

  

  /* =========================
   AFFIRMATIONS / GOALS / HABITS STORAGE
  ========================= */
  let affirmations = JSON.parse(localStorage.getItem("affirmations")) || [];
  let goals = JSON.parse(localStorage.getItem("goals")) || [];
  let habits = JSON.parse(localStorage.getItem("habits")) || {};

  function saveAffirmations() {
    localStorage.setItem("affirmations", JSON.stringify(affirmations));
  }

  function saveGoals() {
    localStorage.setItem("goals", JSON.stringify(goals));
  }

  function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits));
  }

  function saveWeeklyTasks() {
    localStorage.setItem("weeklyTasks", JSON.stringify(weeklyTasks));
  }

  let journal = JSON.parse(localStorage.getItem("journal")) || {};

  function saveJournal() {
    localStorage.setItem("journal", JSON.stringify(journal));
  }

  /* =========================
     HELPERS
  ========================== */
  function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  }

  function getWeekKey(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const sunday = new Date(d);
    sunday.setDate(d.getDate() - d.getDay());
    return sunday.toISOString().split("T")[0];
  }

  function getCurrentWeekTasks() {
    const weekKey = getWeekKey(appState.selectedDate);

    if (!weeklyTasks[weekKey]) {
      weeklyTasks[weekKey] = Array.from({ length: 6 }, () => []);
      saveWeeklyTasks(); // <-- CRITICAL
    }

    return weeklyTasks[weekKey];
  }
  function getDateKey(date) {
    return date.toISOString().split("T")[0];
  }
  /* =========================
     SHARED STATE
  ========================== */
  const appState = {
    selectedDate: new Date(),
    get year() { return this.selectedDate.getFullYear(); },
    get month() { return this.selectedDate.getMonth(); },
    get day() { return this.selectedDate.getDate(); },
    get weekKey() { return getWeekKey(this.selectedDate); }
  };

  /* =========================
     CALENDAR DOM
  ========================== */
  const monthYearEl = document.querySelector(".year");
  const calendarGrid = document.querySelector(".calendar-week");
  const prevBtn = document.querySelector(".day-nav button:first-child");
  const todayBtn = document.querySelector(".day-nav button:nth-child(2)");
  const nextBtn = document.querySelector(".day-nav button:last-child");

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  /* =========================
     RENDER FUNCTIONS
  ========================== */
  function renderMonthYear() {
    monthYearEl.textContent = `${months[appState.month]} ${appState.year}`;
  }

  function renderCalendar() {
    calendarGrid.innerHTML = "";

    const year = appState.year;
    const month = appState.month;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = getDaysInMonth(year, month);
    const daysInPrev = getDaysInMonth(year, month - 1);

    for (let i = 0; i < 42; i++) {
      const dayEl = document.createElement("div");
      dayEl.classList.add("day");

      let dayNumber;

      if (i < firstDay) {
        dayNumber = daysInPrev - firstDay + i + 1;
        dayEl.classList.add("faded");
      } else if (i < firstDay + daysInMonth) {
        dayNumber = i - firstDay + 1;

        if (dayNumber === appState.day) {
          dayEl.classList.add("selected");
        }

        dayEl.addEventListener("click", () => {
          appState.selectedDate = new Date(year, month, dayNumber);
          renderCalendar();
          onDateChange();
        });
      } else {
        dayNumber = i - (firstDay + daysInMonth) + 1;
        dayEl.classList.add("faded");
      }

      dayEl.textContent = dayNumber;
      calendarGrid.appendChild(dayEl);
    }
  }

  function renderWeeklyTasks() {
    const weekTasks = getCurrentWeekTasks();

    document.querySelectorAll(".to-do").forEach((dayBox) => {
      const dayIndex = Number(dayBox.dataset.day);
      const list = dayBox.querySelector(".todo-list");
      list.innerHTML = "";

      weekTasks[dayIndex].forEach((task, taskIndex) => {
        const li = document.createElement("li");
        li.classList.add("task-item");

        /* Checkbox */
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
          task.done = checkbox.checked;
          saveWeeklyTasks();
          renderWeeklyTasks();
        });

        const span = document.createElement("span");
        span.textContent = task.text;

        if (task.done) {
          span.classList.add("done");
        }

        const delBtn = document.createElement("button");
        delBtn.textContent = "✕";
        delBtn.classList.add("delete-task");

        delBtn.addEventListener("click", () => {
          weekTasks[dayIndex].splice(taskIndex, 1);
          saveWeeklyTasks();
          renderWeeklyTasks();
        });

        li.append(checkbox, span, delBtn);
        list.appendChild(li);
      });
    });
  }
  
  function renderAffirmations() {
    const list = document.querySelector(".affirmation-list");
    list.innerHTML = "";

    affirmations.forEach((text, index) => {
      const li = document.createElement("li");
      li.textContent = text;

      const del = document.createElement("button");
      del.textContent = "✕";
      del.className = "delete-task";

      del.addEventListener("click", () => {
        affirmations.splice(index, 1);
        saveAffirmations();
        renderAffirmations();
      });

      li.appendChild(del);
      list.appendChild(li);
    });
  }
  function renderGoals() {
      const list = document.querySelector(".goals-list");
      list.innerHTML = "";

      goals.forEach((text, index) => {
        const li = document.createElement("li");
        li.textContent = text;

        const del = document.createElement("button");
        del.textContent = "✕";
        del.className = "delete-task";

        del.addEventListener("click", () => {
          goals.splice(index, 1);
          saveGoals();
          renderGoals();
        });

        li.appendChild(del);
        list.appendChild(li);
      });
  }
  function renderHabits() {
    const list = document.querySelector(".habits-list");
    if (!list) return;

    list.innerHTML = "";

    const dateKey = getDateKey(appState.selectedDate);

    Object.keys(habits).forEach((habitName) => {
      const li = document.createElement("li");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = habits[habitName][dateKey] || false;

      checkbox.addEventListener("change", () => {
        habits[habitName][dateKey] = checkbox.checked;
        saveHabits();
      });

      const span = document.createElement("span");
      span.textContent = habitName;

      if (checkbox.checked) span.classList.add("done");

      const delBtn = document.createElement("button");
      delBtn.textContent = "✕";
      delBtn.className = "delete-task";

      delBtn.addEventListener("click", () => {
        delete habits[habitName];
        saveHabits();
        renderHabits();
      });

      li.append(checkbox, span, delBtn);
      list.appendChild(li);
    });
  }

  function renderJournal() {
    const dateKey = getDateKey(appState.selectedDate);
    const entry = journal[dateKey] || { feel: "", gratitude: "" };

    const textareas = document.querySelectorAll(".journal-text");

    textareas[0].value = entry.feel || "";
    textareas[1].value = entry.gratitude || "";
  }


  /* INPUT HANDLING */
  function setupWeeklyTaskInputs() {
    document.querySelectorAll(".to-do").forEach((dayBox) => {
      const input = dayBox.querySelector(".task-input");
      const button = dayBox.querySelector(".add-task");

      button.addEventListener("click", () => {
        if (!input.value.trim()) return;

        const dayIndex = Number(dayBox.dataset.day);
        const weekTasks = getCurrentWeekTasks();

        weekTasks[dayIndex].push({
          text: input.value.trim(),
          done: false
        });

        input.value = "";
        saveWeeklyTasks();
        renderWeeklyTasks();
      });
    });
  }
    function setupAffirmationInput() {
      const input = document.querySelector(".affirmation-input");
      const button = document.querySelector(".add-affirmation");

      button.addEventListener("click", () => {
      if (!input.value.trim()) return;
      affirmations.push(input.value.trim());
      input.value = "";
      saveAffirmations();
      renderAffirmations();
    });
  }

  function setupGoalInput() {
    const input = document.querySelector(".goal-input");
    const button = document.querySelector(".add-goal");

    button.addEventListener("click", () => {
      if (!input.value.trim()) return;
      goals.push(input.value.trim());
      input.value = "";
     saveGoals();
      renderGoals();
    });
  }

  function setupHabitInput() {
    const input = document.querySelector(".habit-input");
    const button = document.querySelector(".add-habit");

    button.addEventListener("click", () => {
      if (!input.value.trim()) return;

      const name = input.value.trim();
      if (!habits[name]) habits[name] = {};

      input.value = "";
      saveHabits();
      renderHabits();
    });
  }

  function setupJournalInputs() {
    const textareas = document.querySelectorAll(".journal-text");

    textareas.forEach((textarea, index) => {
      const type = index === 0 ? "feel" : "gratitude";

      textarea.addEventListener("input", () => {
        const dateKey = getDateKey(appState.selectedDate);

        if (!journal[dateKey]) {
          journal[dateKey] = { feel: "", gratitude: "" };
        }

        journal[dateKey][type] = textarea.value;
        saveJournal();
      });
    });
  }


  /*STATE CHANGE */
  function onDateChange() {
    renderWeeklyTasks();
    renderHabits();
    renderJournal();
  }

  /* EVENTS */
  nextBtn.addEventListener("click", () => {
    appState.selectedDate.setMonth(appState.month + 1);
    renderMonthYear();
    renderCalendar();
    onDateChange();
  });

  prevBtn.addEventListener("click", () => {
    appState.selectedDate.setMonth(appState.month - 1);
    renderMonthYear();
    renderCalendar();
    onDateChange();
  });

  todayBtn.addEventListener("click", () => {
    appState.selectedDate = new Date();
    renderMonthYear();
    renderCalendar();
    onDateChange();
  });

  /* =========================
     INITIAL LOAD
  ========================== */
  renderMonthYear();
  renderCalendar();
  setupWeeklyTaskInputs();
  onDateChange();
  renderAffirmations();
  renderGoals();
  renderHabits();

  setupAffirmationInput();
  setupGoalInput();
  setupHabitInput();
  setupJournalInputs();


});
