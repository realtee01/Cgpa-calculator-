document.addEventListener('DOMContentLoaded', () => {
    const welcomeScreen = document.getElementById('welcome-screen');
    const mainApp = document.getElementById('main-app');
    const nameInput = document.getElementById('name-input');
    const enterBtn = document.getElementById('enter-portal');

    const storage = {
        get(key) { try { return localStorage.getItem(key); } catch { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } }
    };

    function login(name) {
        if (name && name.trim() !== "") {
            storage.set('student-name', name.trim());
            document.querySelectorAll('#display-name, #display-name-mobile').forEach(el => {
                if (el) el.innerText = name;
            });
            welcomeScreen.style.opacity = '0';
            welcomeScreen.style.pointerEvents = 'none';
            setTimeout(() => {
                welcomeScreen.classList.add('hidden');
                welcomeScreen.style.display = 'none';
                mainApp.classList.remove('hidden');
            }, 600);
        }
    }

    const savedName = storage.get('student-name');
    if (savedName) login(savedName);

    const tryLogin = () => {
        if (!nameInput.value.trim()) {
            nameInput.setAttribute('aria-invalid', 'true');
            nameInput.classList.add('border-red-400');
            nameInput.focus();
            return;
        }
        login(nameInput.value);
    };
    enterBtn.addEventListener('click', tryLogin);
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryLogin(); });

    const themeToggles = [document.getElementById('main-theme-toggle'), document.getElementById('mobile-theme-toggle'), document.getElementById('login-theme-toggle')];
    themeToggles.forEach(btn => {
        if (btn) btn.addEventListener('click', () => {
            document.documentElement.classList.toggle('dark');
            storage.set('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        });
    });

    if (storage.get('theme') === 'dark') document.documentElement.classList.add('dark');

    const courseList = document.getElementById('course-list');
    const addBtn = document.getElementById('add-course');

    function createRow() {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="text" aria-label="Course name" placeholder="e.g. GST 101" class="course-name"></td>
            <td><input type="number" aria-label="Course units" min="0" max="10" step="1" inputmode="numeric" placeholder="0" class="unit-input"></td>
            <td><select aria-label="Course grade" class="grade-input"><option value="" selected>—</option><option value="5">A</option><option value="4">B</option><option value="3">C</option><option value="2">D</option><option value="1">E</option><option value="0">F</option></select></td>
            <td><button type="button" aria-label="Remove course" class="remove-row"><svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg></button></td>
        `;
        courseList.appendChild(tr);
    }

    for (let i = 0; i < 4; i++) createRow();
    addBtn.addEventListener('click', createRow);

    const updatePerformance = () => {
        let totalU = 0, totalP = 0;
        courseList.querySelectorAll('tr').forEach(row => {
            const unitInput = row.querySelector('.unit-input');
            const gradeInput = row.querySelector('.grade-input');
            const raw = unitInput.value.trim();
            const u = Number(raw);
            // Units must be a whole number from 0 to 10; anything else is flagged and excluded
            const validUnits = raw !== '' && Number.isInteger(u) && u >= 0 && u <= 10;
            unitInput.setAttribute('aria-invalid', raw !== '' && !validUnits ? 'true' : 'false');
            unitInput.classList.toggle('invalid', raw !== '' && !validUnits);
            if (!validUnits || gradeInput.value === '') return;
            totalU += u;
            totalP += u * Number(gradeInput.value);
        });

        const gpa = totalU > 0 ? (totalP / totalU).toFixed(2) : "0.00";
        document.querySelectorAll('#final-gpa, #final-gpa-mobile').forEach(el => el.innerText = gpa);
        const unitsMobile = document.getElementById('total-units-mobile');
        if (unitsMobile) unitsMobile.innerText = totalU;
        const unitsDesktop = document.getElementById('total-units');
        if (unitsDesktop) unitsDesktop.innerHTML = totalU + ' <span class="units-suffix">UNITS</span>';
    };

    // Recalculate live on any edit or row removal, so the result is never stale
    courseList.addEventListener('input', updatePerformance);
    courseList.addEventListener('change', updatePerformance);
    courseList.addEventListener('click', (e) => {
        const btn = e.target.closest('.remove-row');
        if (btn) { btn.closest('tr').remove(); updatePerformance(); }
    });

    const btnDesktop = document.getElementById('calculate-btn-desktop');
    const btnMobile = document.getElementById('calculate-btn-mobile');
    if (btnDesktop) btnDesktop.addEventListener('click', updatePerformance);
    if (btnMobile) btnMobile.addEventListener('click', updatePerformance);
});
