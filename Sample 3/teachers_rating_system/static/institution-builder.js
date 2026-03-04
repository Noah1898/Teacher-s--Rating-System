/* ==========================================
   INSTITUTION BUILDER WIZARD
   Dynamic DOM generation and JSON storage
   ========================================== */

let setupState = {
    step: 1,
    name: '',
    type: null, // 'school' | 'college'
    structure: {} // The final nested data
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    // Populate dropdown if data exists
    const deptSelect = document.getElementById('predefinedDepts');
    if (deptSelect && window.tnEngineeringData) {
        Object.keys(window.tnEngineeringData).forEach(dept => {
            const opt = document.createElement('option');
            opt.value = dept;
            opt.textContent = dept;
            deptSelect.appendChild(opt);
        });
    }

    // Set Admin Name if stored
    try {
        const user = JSON.parse(localStorage.getItem('institutionUser'));
        if (user && user.name) {
            document.getElementById('adminNameDisplay').innerHTML = user.name;
        }
    } catch { }

    updateUI();
});

function selectType(type) {
    setupState.type = type;
    document.getElementById('type-school').classList.remove('selected');
    document.getElementById('type-college').classList.remove('selected');
    document.getElementById('type-' + type).classList.add('selected');
}

function updateUI() {
    // Hide all steps
    document.querySelectorAll('.setup-step').forEach(s => s.classList.remove('active'));

    // Progress Bars
    if (setupState.step === 1) {
        document.getElementById('prog-1').style.background = 'var(--primary)';
        document.getElementById('prog-2').style.background = 'var(--border-color)';
        document.getElementById('prog-3').style.background = 'var(--border-color)';

        document.getElementById('step1').classList.add('active');
        document.getElementById('btnBack').style.display = 'none';
        document.getElementById('btnNext').style.display = 'block';
        document.getElementById('btnSave').style.display = 'none';
    }
    else if (setupState.step === 2) {
        document.getElementById('prog-1').style.background = 'var(--primary)';
        document.getElementById('prog-2').style.background = 'var(--primary)';
        document.getElementById('prog-3').style.background = 'var(--border-color)';

        document.getElementById('btnBack').style.display = 'block';
        document.getElementById('btnNext').style.display = 'block';
        document.getElementById('btnSave').style.display = 'none';

        if (setupState.type === 'school') {
            document.getElementById('step2-school').classList.add('active');
        } else {
            document.getElementById('step2-college').classList.add('active');
        }
    }
    else if (setupState.step === 3) {
        document.getElementById('prog-1').style.background = 'var(--primary)';
        document.getElementById('prog-2').style.background = 'var(--primary)';
        document.getElementById('prog-3').style.background = 'var(--primary)';

        document.getElementById('step3').classList.add('active');
        document.getElementById('btnBack').style.display = 'block';
        document.getElementById('btnNext').style.display = 'none';
        document.getElementById('btnSave').style.display = 'block';

        generateSummary();
    }
}

function goNext() {
    if (setupState.step === 1) {
        const nameVal = document.getElementById('instName').value.trim();
        if (!nameVal) {
            alert('Please enter an Institution Name');
            return;
        }
        if (!setupState.type) {
            alert('Please select School or College');
            return;
        }
        setupState.name = nameVal;

        // Reset structure if type changed
        if (setupState.structure.type !== setupState.type) {
            setupState.structure = { type: setupState.type, items: {} };
            document.getElementById('schoolClassesContainer').innerHTML = '';
            document.getElementById('collegeDepartmentsContainer').innerHTML = '';
        }
    }

    if (setupState.step === 2) {
        // Validation could be added here to ensure at least one class/dept is created
        if (Object.keys(setupState.structure.items).length === 0) {
            const warning = setupState.type === 'school' ? 'Add at least one Class' : 'Add at least one Department';
            alert(warning);
            return;
        }
    }

    setupState.step++;
    updateUI();
}

function goBack() {
    setupState.step--;
    updateUI();
}

// ==========================================
// COLLEGE BUILDER
// ==========================================

function addPredefinedDepartment() {
    const sel = document.getElementById('predefinedDepts');
    const deptName = sel.value;
    if (!deptName) return;

    if (setupState.structure.items[deptName]) {
        alert('Department already added');
        return;
    }

    // deep copy the template data
    const deptData = JSON.parse(JSON.stringify(window.tnEngineeringData[deptName]));
    setupState.structure.items[deptName] = deptData;

    renderCollegeDepartments();
}

function addCustomDepartment() {
    const name = prompt("Enter new department name:");
    if (!name || name.trim() === '') return;
    if (setupState.structure.items[name]) {
        alert('Department already exists');
        return;
    }

    // Initialize 8 blank semesters
    let blankSemesters = {};
    for (let i = 1; i <= 8; i++) {
        blankSemesters[i] = { subjects: {} };
    }
    setupState.structure.items[name] = blankSemesters;
    renderCollegeDepartments();
}

function renderCollegeDepartments() {
    const container = document.getElementById('collegeDepartmentsContainer');
    container.innerHTML = '';

    Object.keys(setupState.structure.items).forEach(deptName => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'dynamic-item';

        // Header
        const header = document.createElement('h3');
        header.textContent = deptName;
        header.style.marginBottom = '10px';
        header.style.color = 'var(--primary)';

        // Semesters summary (just showing semester count and subject count for brevity in UI)
        let subCount = 0;
        let tCount = 0;
        const semesters = setupState.structure.items[deptName];

        Object.keys(semesters).forEach(sem => {
            const subjects = semesters[sem].subjects;
            Object.keys(subjects).forEach(sub => {
                subCount++;
                tCount += subjects[sub].length;
            });
        });

        const summary = document.createElement('p');
        summary.className = 'text-secondary';
        summary.innerHTML = `<i class="fas fa-book"></i> ${subCount} Subjects &nbsp; <i class="fas fa-chalkboard-teacher"></i> ${tCount} Teachers across 8 Semesters.`;

        // Remove button
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = '<i class="fas fa-trash"></i>';
        removeBtn.onclick = () => {
            if (confirm(`Remove ${deptName}?`)) {
                delete setupState.structure.items[deptName];
                renderCollegeDepartments();
            }
        };

        itemDiv.appendChild(header);
        itemDiv.appendChild(summary);
        itemDiv.appendChild(removeBtn);
        container.appendChild(itemDiv);
    });
}

// ==========================================
// SCHOOL BUILDER
// ==========================================

function addSchoolClass() {
    const className = prompt("Enter Class Name (e.g. 10th Standard - A section):");
    if (!className || className.trim() === '') return;
    if (setupState.structure.items[className]) {
        alert('Class already exists');
        return;
    }

    setupState.structure.items[className] = { subjects: {} };
    renderSchoolClasses();
}

function addChildSubjectToClass(className) {
    const subName = prompt("Enter Subject Name (e.g. Mathematics):");
    if (!subName || subName.trim() === '') return;

    if (!setupState.structure.items[className].subjects[subName]) {
        setupState.structure.items[className].subjects[subName] = [];
    }

    renderSchoolClasses();
}

function addChildTeacherToSubject(className, subName) {
    const tName = prompt(`Enter Teacher Name for ${subName}:`);
    if (!tName || tName.trim() === '') return;

    setupState.structure.items[className].subjects[subName].push(tName);
    renderSchoolClasses();
}

function renderSchoolClasses() {
    const container = document.getElementById('schoolClassesContainer');
    container.innerHTML = '';

    Object.keys(setupState.structure.items).forEach(className => {
        const classObj = setupState.structure.items[className];

        const itemDiv = document.createElement('div');
        itemDiv.className = 'dynamic-item';

        const header = document.createElement('h3');
        header.textContent = className;
        header.style.marginBottom = '10px';

        // Optional Remove class
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = '<i class="fas fa-trash"></i>';
        removeBtn.onclick = () => {
            delete setupState.structure.items[className];
            renderSchoolClasses();
        };

        const subjectsContainer = document.createElement('div');
        subjectsContainer.style.background = 'var(--bg-tertiary)';
        subjectsContainer.style.padding = '10px';
        subjectsContainer.style.borderRadius = 'var(--radius-md)';
        subjectsContainer.style.marginTop = '10px';

        // Render existing subjects
        Object.keys(classObj.subjects).forEach(sub => {
            const subDiv = document.createElement('div');
            subDiv.style.marginBottom = '15px';
            subDiv.innerHTML = `<strong style="color: var(--primary);">${sub}</strong>`;

            const teacherTags = document.createElement('div');
            teacherTags.className = 'tag-container';

            classObj.subjects[sub].forEach((t, tIndex) => {
                const tag = document.createElement('span');
                tag.className = 'tag';
                tag.innerHTML = `${t} <span class="tag-remove" title="Remove" onclick="removeSchoolTeacher('${className}', '${sub}', ${tIndex})"><i class="fas fa-times"></i></span>`;
                teacherTags.appendChild(tag);
            });

            const addTBtn = document.createElement('button');
            addTBtn.style.cssText = 'background:none; border:none; color:var(--primary); font-size:0.85rem; cursor:pointer; margin-top:5px; text-decoration:underline;';
            addTBtn.textContent = '+ Add Teacher';
            addTBtn.onclick = () => addChildTeacherToSubject(className, sub);

            subDiv.appendChild(teacherTags);
            subDiv.appendChild(addTBtn);
            subjectsContainer.appendChild(subDiv);
        });

        const addSubBtn = document.createElement('button');
        addSubBtn.className = 'btn-secondary premium-btn';
        addSubBtn.style.padding = '5px 10px';
        addSubBtn.style.fontSize = '0.85rem';
        addSubBtn.innerHTML = '<i class="fas fa-plus"></i> Add Subject';
        addSubBtn.onclick = () => addChildSubjectToClass(className);

        itemDiv.appendChild(header);
        itemDiv.appendChild(removeBtn);
        itemDiv.appendChild(subjectsContainer);
        itemDiv.appendChild(addSubBtn);

        container.appendChild(itemDiv);
    });
}

function removeSchoolTeacher(className, subName, tIndex) {
    if (setupState.structure.items[className] && setupState.structure.items[className].subjects[subName]) {
        setupState.structure.items[className].subjects[subName].splice(tIndex, 1);
        renderSchoolClasses();
    }
}

// ==========================================
// FINALIZE & SAVE
// ==========================================

function generateSummary() {
    const box = document.getElementById('summaryBox');
    let html = `<strong>Institution:</strong> ${setupState.name}<br>`;
    html += `<strong>Type:</strong> ${setupState.type.charAt(0).toUpperCase() + setupState.type.slice(1)}<br><br>`;

    html += `<strong>Data Loaded:</strong><br>`;
    if (setupState.type === 'college') {
        const depts = Object.keys(setupState.structure.items);
        html += `<ul>`;
        depts.forEach(d => {
            html += `<li>${d} (8 Semesters mapped)</li>`;
        });
        html += `</ul>`;
    } else {
        const classes = Object.keys(setupState.structure.items);
        html += `<ul>`;
        classes.forEach(c => {
            const subCount = Object.keys(setupState.structure.items[c].subjects).length;
            html += `<li>${c} - ${subCount} Subjects</li>`;
        });
        html += `</ul>`;
    }

    box.innerHTML = html;
}

function finalizeSetup() {
    // Generate unique ID
    const instId = 'inst_' + Math.random().toString(36).substr(2, 9);

    const finalData = {
        id: instId,
        name: setupState.name,
        type: setupState.type,
        data: setupState.structure.items
    };

    try {
        let existing = JSON.parse(localStorage.getItem('institutions') || '[]');
        existing.push(finalData);
        localStorage.setItem('institutions', JSON.stringify(existing));

        // Also save as default selected institution for demo
        localStorage.setItem('currentInstitutionId', instId);

        // Save alert
        const btn = document.getElementById('btnSave');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving to Database...';

        setTimeout(() => {
            alert('Institution Registration Complete! Redirecting to student rating page...');
            window.location.href = 'index.html';
        }, 1500);

    } catch (e) {
        console.error("Local Storage Error: ", e);
        alert('Failed to save data locally. Storage might be full.');
    }
}
