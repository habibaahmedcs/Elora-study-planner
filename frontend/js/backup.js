/* ============================================================
   Export / Import backup
   ============================================================ */
const JSON_KEYS = ['customMultiColors'];
const STRING_KEYS = ['theme', 'palette', 'studyAutoStart'];

const TASK_KEYS = ['name', 'time', 'priority', 'category', 'completed', 'notified', 'reminded3h', 'reminded1h'];
const CLASS_KEYS = ['day', 'start', 'end', 'subject', 'room', 'type'];
const SESSION_KEYS = ['subject', 'start', 'end', 'minutes'];

const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

function pick(obj, keys) {
    return Object.fromEntries(keys.map(k => [k, obj[k]]));
}

if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        const data = { version: 3 };
        data.myTasks = tasks.map(t => pick(t, TASK_KEYS));
        data.myTimetable = timetable.map(c => pick(c, CLASS_KEYS));
        data.studyLog = studyLog.map(s => pick(s, SESSION_KEYS));
        JSON_KEYS.forEach(k => { data[k] = load(k, null); });
        STRING_KEYS.forEach(k => { data[k] = loadStr(k, null); });

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `elora-backup-${dateKey(new Date())}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(a.href);
    });
}

if (importBtn && importFile) {
    importBtn.addEventListener('click', () => importFile.click());

    importFile.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const data = JSON.parse(await file.text());
            if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('bad format');
            if (data.myTasks != null && !Array.isArray(data.myTasks)) throw new Error('bad tasks');
            if (data.myTimetable != null && !Array.isArray(data.myTimetable)) throw new Error('bad timetable');
            if (data.studyLog != null && !Array.isArray(data.studyLog)) throw new Error('bad log');

            if (!confirm('This will replace your current data. Continue?')) {
                importFile.value = '';
                return;
            }

            const oldPaths = [
                ...tasks.map(t => '/tasks/' + t.id),
                ...timetable.map(c => '/timetable/' + c.id),
                ...studyLog.map(s => '/study/' + s.id)
            ];

            for (const t of data.myTasks || []) {
                await api('/tasks', 'POST', { ...pick(t, TASK_KEYS), owner: userId });
            }
            for (const c of data.myTimetable || []) {
                await api('/timetable', 'POST', { ...pick(c, CLASS_KEYS), owner: userId });
            }
            for (const s of data.studyLog || []) {
                await api('/study', 'POST', { ...pick(s, SESSION_KEYS), owner: userId });
            }
            await Promise.all(oldPaths.map(path => api(path, 'DELETE')));

            JSON_KEYS.forEach(k => { if (data[k] != null) save(k, data[k]); });
            STRING_KEYS.forEach(k => { if (data[k] != null) saveStr(k, String(data[k])); });
            location.reload();
        } catch (err) {
            alert('Invalid backup file.');
            importFile.value = '';
        }
    });
}