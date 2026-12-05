/* ============================================================
   Calendar
   ============================================================ */
const calWeekdayNames = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const calToday = new Date();
let calYear = calToday.getFullYear();
let calMonth = calToday.getMonth();
let calSelected = dateKey(calToday);

function renderCalendar() {
    const titleEl = document.getElementById('calTitle');
    const weekdaysEl = document.getElementById('calWeekdays');
    const daysEl = document.getElementById('calDays');
    if (!titleEl || !weekdaysEl || !daysEl) return;

    titleEl.textContent = '✮' + new Date(calYear, calMonth, 1)
        .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    weekdaysEl.innerHTML = calWeekdayNames
        .map(name => `<div class="cal-weekday">${name}</div>`)
        .join('');

    const tasksByDay = {};
    tasks.forEach(task => {
        const key = dateKey(new Date(task.time));
        if (!tasksByDay[key]) tasksByDay[key] = [];
        tasksByDay[key].push(task);
    });

    const studyByDay = {};
    studyLog.forEach(s => {
        const key = dateKey(new Date(s.start));
        if (!studyByDay[key]) studyByDay[key] = [];
        studyByDay[key].push(s);
    });

    const firstDay = new Date(calYear, calMonth, 1);
    const offset = (firstDay.getDay() + 1) % 7;
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const todayKey = dateKey(new Date());
    const maxDots = 8;

    let html = '';
    for (let i = 0; i < offset; i++) {
        html += `<div class="cal-day empty"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const key = `${calYear}-${pad2(calMonth + 1)}-${pad2(d)}`;
        const weekday = new Date(calYear, calMonth, d).getDay();

        const dots = [];
        (tasksByDay[key] || []).forEach(t => {
            dots.push(`<i class="cal-dot ${esc(t.priority || 'medium')} ${t.completed ? 'done' : ''}"></i>`);
        });
        getClassesForWeekday(weekday).forEach(() => {
            dots.push(`<i class="cal-dot class"></i>`);
        });
        (studyByDay[key] || []).forEach(() => {
            dots.push(`<i class="cal-dot study"></i>`);
        });

        const shown = dots.slice(0, maxDots).join('');
        const more = dots.length > maxDots
            ? `<span class="cal-more">+${dots.length - maxDots}</span>` : '';

        const classes = ['cal-day'];
        if (key === todayKey) classes.push('today');
        if (key === calSelected) classes.push('selected');

        html += `
            <button type="button" class="${classes.join(' ')}" data-action="select-day" data-key="${key}" aria-pressed="${key === calSelected}">
                <span>${d}</span>
                <div class="cal-dots">${shown}${more}</div>
            </button>
        `;
    }

    daysEl.innerHTML = html;
    renderCalDayPanel(tasksByDay);
}

function renderCalDayPanel(tasksByDay) {
    const titleEl = document.getElementById('calSelectedTitle');
    const contentEl = document.getElementById('calDayContent');
    if (!titleEl || !contentEl) return;

    if (!calSelected) {
        titleEl.textContent = '✮Select a day';
        contentEl.innerHTML = '<p>Click on a day to see its schedule.</p>';
        return;
    }

    const [y, m, d] = calSelected.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    titleEl.textContent = '✮' + dateObj
        .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    const dayTasks = (tasksByDay[calSelected] || []).slice().sort((a, b) => a.time - b.time);
    const dayClasses = getClassesForWeekday(dateObj.getDay());
    const daySessions = sessionsOn(calSelected).sort((a, b) => a.start - b.start);
    const studyMinutes = daySessions.reduce((sum, s) => sum + s.minutes, 0);

    let html = '';

    if (dayTasks.length) {
        html += `<h3 class="cal-section-title">Tasks & Deadlines</h3>
            <div class="tasks-list">${dayTasks.map(t => createTaskCard(t, t.completed)).join('')}</div>`;
    }

    if (dayClasses.length) {
        html += `<h3 class="cal-section-title">Classes</h3>
            <div class="tasks-list">${dayClasses.map(createClassCard).join('')}</div>`;
    }

    if (daySessions.length) {
        html += `<h3 class="cal-section-title">Study Sessions (${daySessions.length} · ${studyMinutes} min)</h3>
            <div class="tasks-list">${daySessions.map(createSessionCard).join('')}</div>`;
    }

    contentEl.innerHTML = html || '<p>Nothing scheduled on this day.</p>';
}

function selectCalDay(key) {
    calSelected = key;
    renderCalendar();
}

const calPrevBtn = document.getElementById('calPrev');
const calNextBtn = document.getElementById('calNext');

if (calPrevBtn) {
    calPrevBtn.addEventListener('click', () => {
        calMonth--;
        if (calMonth < 0) {
            calMonth = 11;
            calYear--;
        }
        renderCalendar();
    });
}

if (calNextBtn) {
    calNextBtn.addEventListener('click', () => {
        calMonth++;
        if (calMonth > 11) {
            calMonth = 0;
            calYear++;
        }
        renderCalendar();
    });
}
