/* ============================================================
   Timetable (array based, supports multiple classes per slot)
   ============================================================ */
function migrateTimetable(data) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== 'object') return [];
    return Object.entries(data)
        .filter(([, e]) => e && typeof e.rawTime === 'string')
        .map(([key, e], i) => {
            const [start, end] = e.rawTime.split('|');
            return {
                id: Date.now() + i,
                day: key.split('_')[0],
                start,
                end,
                subject: e.subject,
                room: e.room,
                type: e.type
            };
        });
}

let timetable = migrateTimetable(load('myTimetable', {}));
save('myTimetable', timetable);

function formatTime12Hour(time24) {
    if (!time24) return '';
    let [hours, minutes] = time24.split(':');
    hours = parseInt(hours);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
}

const timetableForm = document.getElementById('timetableForm');
if (timetableForm) {
    timetableForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const day = document.getElementById('classDay').value;
        const start = document.getElementById('startTime').value;
        const end = document.getElementById('endTime').value;
        const subject = document.getElementById('subjectName').value.trim();
        const room = document.getElementById('classRoom').value.trim();
        const type = document.getElementById('classType').value;

        if (start >= end) {
            alert('End time must be after start time.');
            return;
        }

        const clash = timetable.find(c => c.day === day && start < c.end && end > c.start);
        if (clash && !confirm(
            `This overlaps with "${clash.subject}" (${formatTime12Hour(clash.start)} - ${formatTime12Hour(clash.end)}). Add anyway?`
        )) return;

        timetable.push({
            id: Date.now(),
            day, start, end,
            subject, room, type
        });

        save('myTimetable', timetable);
        renderTimetable();
        renderCalendar();
        renderDashboard();
        this.reset();
    });
}

function renderTimetable() {
    const tbody = document.getElementById('timetableBody');
    const theadRow = document.querySelector('.elora-table thead tr');
    if (!tbody || !theadRow) return;

    const uniqueTimeRanges = [...new Set(timetable.map(c => `${c.start}|${c.end}`))].sort();

    const weekOrder = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const activeDays = [...new Set(timetable.map(c => c.day))]
        .sort((a, b) => weekOrder.indexOf(a) - weekOrder.indexOf(b));

    if (uniqueTimeRanges.length === 0 || activeDays.length === 0) {
        theadRow.innerHTML = `<th class="time-col">Time</th><th>No days selected yet</th>`;
        tbody.innerHTML = `
            <tr>
                <td colspan="2" style="padding: 30px; font-style: italic; text-align: center;">
                    No classes added yet. Use the form above to build your study schedule!
                </td>
            </tr>
        `;
        return;
    }

    let headerHTML = `<th class="time-col">Time</th>`;
    activeDays.forEach(day => {
        const capitalizedDay = day.charAt(0).toUpperCase() + day.slice(1);
        headerHTML += `<th>${esc(capitalizedDay)}</th>`;
    });
    theadRow.innerHTML = headerHTML;

    tbody.innerHTML = uniqueTimeRanges.map(rawTime => {
        const [start, end] = rawTime.split('|');
        const displayTime = `${formatTime12Hour(start)} to ${formatTime12Hour(end)}`;

        const rowCells = activeDays.map(day => {
            const entries = timetable.filter(c => c.day === day && c.start === start && c.end === end);

            if (entries.length) {
                return `<td>${entries.map(entry => `
                    <div class="tt-entry">
                        <button type="button" class="cell-delete" data-action="delete-class" data-id="${entry.id}" title="Remove" aria-label="Remove class">✕</button>
                        <div>${esc(entry.subject)}</div>
                        <span class="badge-${esc(entry.type)}">${esc(entry.room)} (${esc(String(entry.type).toUpperCase())})</span>
                    </div>`).join('')}</td>`;
            }
            return '<td></td>';
        }).join('');

        return `
            <tr>
                <td class="time-col">${displayTime}</td>
                ${rowCells}
            </tr>
        `;
    }).join('');
}

function deleteTimetableEntry(id) {
    timetable = timetable.filter(c => c.id !== id);
    save('myTimetable', timetable);
    renderTimetable();
    renderCalendar();
    renderDashboard();
}

function getClassesForWeekday(weekdayIdx) {
    return timetable
        .filter(c => dayIndexByName[c.day] === weekdayIdx)
        .sort((a, b) => a.start.localeCompare(b.start));
}

function createClassCard(entry) {
    return `
        <div class="task-item">
            <div class="task-details">
                <strong>${esc(entry.subject)}</strong>
                <div class="task-info">
                    <span class="badge-${esc(entry.type)}" style="margin-top: 0;">${esc(entry.room)} (${esc(String(entry.type).toUpperCase())})</span>
                </div>
                <small>⌛︎ ${formatTime12Hour(entry.start)} to ${formatTime12Hour(entry.end)}</small>
            </div>
        </div>
    `;
}
