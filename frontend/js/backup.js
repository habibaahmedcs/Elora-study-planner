/* ============================================================
   Export / Import backup
   ============================================================ */
const JSON_KEYS = ['myTasks', 'myTimetable', 'studyLog', 'customMultiColors'];
const STRING_KEYS = ['theme', 'palette', 'studyAutoStart'];

const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        const data = { version: 2 };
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
            if (data.studyLog != null && !Array.isArray(data.studyLog)) throw new Error('bad log');

            if (!confirm('This will replace your current data. Continue?')) {
                importFile.value = '';
                return;
            }

            JSON_KEYS.forEach(k => { if (data[k] != null) save(k, data[k]); });
            STRING_KEYS.forEach(k => { if (data[k] != null) saveStr(k, String(data[k])); });
            location.reload();
        } catch (err) {
            alert('Invalid backup file.');
            importFile.value = '';
        }
    });
}
