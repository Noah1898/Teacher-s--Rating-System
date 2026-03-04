/* ==========================================
   PRESENTATION MODE MODULE
   Demo data generator, leaderboard, exports,
   statistics & presentation toggle
   ========================================== */

// ==========================================
// 1. TEACHER COLLECTOR
// Walks through all institutions in localStorage
// and returns a flat list of unique teachers
// ==========================================
function collectAllTeachers() {
    const institutions = JSON.parse(localStorage.getItem('institutions') || '[]');
    const teacherMap = {}; // key = teacherName, value = { name, institutionId, dept, subject }

    institutions.forEach(inst => {
        const data = inst.data;
        if (!data) return;

        if (inst.type === 'college') {
            // College structure: data[deptName][semesterNumber].subjects[subjectName] = [teachers]
            Object.keys(data).forEach(deptName => {
                const dept = data[deptName];
                Object.keys(dept).forEach(sem => {
                    const subjects = dept[sem].subjects;
                    if (!subjects) return;
                    Object.keys(subjects).forEach(subName => {
                        const teachers = subjects[subName];
                        if (Array.isArray(teachers)) {
                            teachers.forEach(tName => {
                                if (!teacherMap[tName]) {
                                    teacherMap[tName] = {
                                        name: tName,
                                        institutionId: inst.id,
                                        institutionName: inst.name,
                                        dept: deptName,
                                        subject: subName
                                    };
                                }
                            });
                        }
                    });
                });
            });
        } else if (inst.type === 'school') {
            // School structure: data[className].subjects[subjectName] = [teachers]
            Object.keys(data).forEach(className => {
                const classObj = data[className];
                if (!classObj || !classObj.subjects) return;
                Object.keys(classObj.subjects).forEach(subName => {
                    const teachers = classObj.subjects[subName];
                    if (Array.isArray(teachers)) {
                        teachers.forEach(tName => {
                            if (!teacherMap[tName]) {
                                teacherMap[tName] = {
                                    name: tName,
                                    institutionId: inst.id,
                                    institutionName: inst.name,
                                    dept: className,
                                    subject: subName
                                };
                            }
                        });
                    }
                });
            });
        }
    });

    return Object.values(teacherMap);
}


// ==========================================
// 2. DEMO DATA GENERATOR
// Generates 500–1500 fake student ratings.
// 1–2 teachers become "stars" (4.5–5 avg),
// others get average ratings (3–4).
// ==========================================
function generateDemoData() {
    // Safety: prevent duplicate generation
    if (localStorage.getItem('demoPresentationGenerated') === 'true') {
        console.log('⚠️ Demo data already exists. Skipping generation.');
        return false;
    }

    const teachers = collectAllTeachers();
    if (teachers.length === 0) {
        console.warn('⚠️ No teachers found in any institution. Cannot generate demo data.');
        return false;
    }

    // Decide total ratings: random between 500 and 1500
    const totalRatings = Math.floor(Math.random() * 1001) + 500;

    // Pick 1–2 "star" teachers
    const starCount = Math.min(teachers.length, Math.random() < 0.5 ? 1 : 2);
    const shuffled = [...teachers].sort(() => Math.random() - 0.5);
    const starTeachers = new Set(shuffled.slice(0, starCount).map(t => t.name));

    // Load existing ratings array
    const existingRatings = JSON.parse(localStorage.getItem('teacherRatings') || '[]');

    // Generate ratings
    const newRatings = [];
    for (let i = 0; i < totalRatings; i++) {
        // Pick a random teacher
        const teacher = teachers[Math.floor(Math.random() * teachers.length)];
        const isStar = starTeachers.has(teacher.name);

        // Star teachers get 4–5 (weighted toward 4.5–5)
        // Average teachers get 2–4 (weighted toward 3–3.5)
        let rating;
        if (isStar) {
            // 70% chance of 5, 25% chance of 4, 5% chance of 3
            const roll = Math.random();
            if (roll < 0.70) rating = 5;
            else if (roll < 0.95) rating = 4;
            else rating = 3;
        } else {
            // 10% chance of 5, 25% chance of 4, 35% chance of 3, 20% chance of 2, 10% chance of 1
            const roll = Math.random();
            if (roll < 0.10) rating = 5;
            else if (roll < 0.35) rating = 4;
            else if (roll < 0.70) rating = 3;
            else if (roll < 0.90) rating = 2;
            else rating = 1;
        }

        newRatings.push({
            id: 'demo_' + Date.now() + '_' + i,
            timestamp: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)).toISOString(),
            institutionId: teacher.institutionId,
            institutionType: 'college',
            deptOrClass: teacher.dept,
            semester: '',
            subject: teacher.subject,
            teacher: teacher.name,
            rating: rating,
            feedback: '',
            demoGenerated: true
        });
    }

    // Append to existing ratings
    const allRatings = existingRatings.concat(newRatings);
    localStorage.setItem('teacherRatings', JSON.stringify(allRatings));
    localStorage.setItem('demoPresentationGenerated', 'true');

    console.log(`✅ Generated ${totalRatings} demo ratings for ${teachers.length} teachers (${starCount} stars: ${[...starTeachers].join(', ')})`);
    return true;
}


// ==========================================
// 3. LEADERBOARD BUILDER
// Aggregates all teacherRatings, computes
// average & totalVotes per teacher, returns Top 10
// ==========================================
function buildLeaderboard() {
    const ratings = JSON.parse(localStorage.getItem('teacherRatings') || '[]');

    // Aggregate by teacher name
    const map = {};
    ratings.forEach(r => {
        if (!r.teacher) return;
        if (!map[r.teacher]) {
            map[r.teacher] = { name: r.teacher, ratings: [], totalVotes: 0, sum: 0 };
        }
        map[r.teacher].ratings.push(r.rating);
        map[r.teacher].totalVotes += 1;
        map[r.teacher].sum += r.rating;
    });

    // Calculate averages and sort
    const leaderboard = Object.values(map).map(t => ({
        name: t.name,
        average: t.totalVotes > 0 ? (t.sum / t.totalVotes) : 0,
        totalVotes: t.totalVotes
    }));

    leaderboard.sort((a, b) => b.average - a.average || b.totalVotes - a.totalVotes);

    return leaderboard.slice(0, 10);
}


// ==========================================
// 4. STATISTICS CALCULATOR
// Total votes, total teachers, satisfaction %,
// top performer name
// ==========================================
function calculateStats() {
    const ratings = JSON.parse(localStorage.getItem('teacherRatings') || '[]');
    const teachers = collectAllTeachers();
    const leaderboard = buildLeaderboard();

    const totalVotes = ratings.length;
    const totalTeachers = teachers.length;
    const satisfiedCount = ratings.filter(r => r.rating >= 4).length;
    const satisfactionPct = totalVotes > 0 ? ((satisfiedCount / totalVotes) * 100) : 0;
    const topPerformer = leaderboard.length > 0 ? leaderboard[0].name : 'N/A';

    return {
        totalVotes,
        totalTeachers,
        satisfactionPct: satisfactionPct.toFixed(1),
        topPerformer
    };
}


// ==========================================
// 5A. EXPORT – JSON
// Downloads full institutions array as .json
// ==========================================
function exportJSON() {
    const institutions = localStorage.getItem('institutions') || '[]';
    const blob = new Blob([institutions], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'institutions_data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


// ==========================================
// 5B. EXPORT – CSV
// Downloads leaderboard as CSV
// ==========================================
function exportCSV() {
    const leaderboard = buildLeaderboard();
    let csv = 'Rank,Teacher Name,Average Rating,Total Votes\n';

    leaderboard.forEach((t, i) => {
        csv += `${i + 1},"${t.name}",${t.average.toFixed(2)},${t.totalVotes}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'teacher_leaderboard.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}


// ==========================================
// 5C. EXPORT – PDF (uses jsPDF from CDN)
// Downloads a clean Teacher Rating Report
// ==========================================
function exportPDF() {
    if (typeof window.jspdf === 'undefined' && typeof window.jsPDF === 'undefined') {
        alert('PDF library is still loading. Please try again in a moment.');
        return;
    }

    const { jsPDF } = window.jspdf || { jsPDF: window.jsPDF };
    const doc = new jsPDF();
    const leaderboard = buildLeaderboard();
    const stats = calculateStats();

    // Title
    doc.setFontSize(22);
    doc.setTextColor(26, 60, 52); // dark green
    doc.text('Teacher Rating Report', 105, 25, { align: 'center' });

    // Subtitle
    doc.setFontSize(11);
    doc.setTextColor(100, 100, 100);
    doc.text('EduRate TN - Presentation Mode', 105, 33, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, 105, 39, { align: 'center' });

    // Divider line
    doc.setDrawColor(26, 60, 52);
    doc.setLineWidth(0.5);
    doc.line(20, 44, 190, 44);

    // Statistics section
    doc.setFontSize(14);
    doc.setTextColor(26, 60, 52);
    doc.text('Overview Statistics', 20, 55);

    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text(`Total Votes: ${stats.totalVotes}`, 25, 63);
    doc.text(`Total Teachers: ${stats.totalTeachers}`, 25, 70);
    doc.text(`Student Satisfaction: ${stats.satisfactionPct}%`, 105, 63);
    doc.text(`Top Performer: ${stats.topPerformer}`, 105, 70);

    // Leaderboard Table Header
    doc.setFontSize(14);
    doc.setTextColor(26, 60, 52);
    doc.text('Top 10 Teachers Leaderboard', 20, 85);

    // Table Headers
    const tableTop = 93;
    doc.setFillColor(26, 60, 52);
    doc.rect(20, tableTop - 5, 170, 8, 'F');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('Rank', 25, tableTop);
    doc.text('Teacher Name', 45, tableTop);
    doc.text('Avg Rating', 125, tableTop);
    doc.text('Total Votes', 160, tableTop);

    // Table Rows
    doc.setTextColor(40, 40, 40);
    leaderboard.forEach((t, i) => {
        const y = tableTop + 10 + (i * 8);

        // Alternating row background
        if (i % 2 === 0) {
            doc.setFillColor(240, 245, 240);
            doc.rect(20, y - 5, 170, 8, 'F');
        }

        doc.setFontSize(10);
        doc.text(`#${i + 1}`, 27, y);
        doc.text(t.name, 45, y);
        doc.text(t.average.toFixed(2), 130, y);
        doc.text(String(t.totalVotes), 167, y);
    });

    // Footer
    const footerY = tableTop + 10 + (leaderboard.length * 8) + 15;
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('© 2026 EduRate TN - Made with ❤ by Giftlin Sam & Team', 105, footerY, { align: 'center' });

    doc.save('teacher_rating_report.pdf');
}


// ==========================================
// 6. PRESENTATION MODE TOGGLE
// Enables/disables the presentation panel
// ==========================================
let presentationActive = false;

function enablePresentationMode() {
    // Generate demo data if not already done
    generateDemoData();

    // Build the panel content
    const panel = document.getElementById('presentationPanel');
    if (!panel) return;

    const stats = calculateStats();
    const leaderboard = buildLeaderboard();

    // Stats Cards
    const statsHTML = `
        <div class="pres-stats-grid">
            <div class="pres-stat-card">
                <div class="pres-stat-icon"><i class="fas fa-chart-line"></i></div>
                <div class="pres-stat-value" data-target="${stats.totalVotes}">0</div>
                <div class="pres-stat-label">Total Votes</div>
            </div>
            <div class="pres-stat-card">
                <div class="pres-stat-icon"><i class="fas fa-chalkboard-teacher"></i></div>
                <div class="pres-stat-value" data-target="${stats.totalTeachers}">0</div>
                <div class="pres-stat-label">Total Teachers</div>
            </div>
            <div class="pres-stat-card">
                <div class="pres-stat-icon"><i class="fas fa-smile-beam"></i></div>
                <div class="pres-stat-value" data-target="${stats.satisfactionPct}" data-suffix="%">0</div>
                <div class="pres-stat-label">Satisfaction</div>
            </div>
            <div class="pres-stat-card pres-stat-highlight">
                <div class="pres-stat-icon"><i class="fas fa-trophy"></i></div>
                <div class="pres-stat-value pres-top-name">${stats.topPerformer}</div>
                <div class="pres-stat-label">Top Performer</div>
            </div>
        </div>
    `;

    // Leaderboard Table
    let leaderboardRows = '';
    leaderboard.forEach((t, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
        const starClass = i < 3 ? 'pres-top-three' : '';
        leaderboardRows += `
            <tr class="pres-lb-row ${starClass}" style="animation-delay: ${i * 0.08}s">
                <td class="pres-rank">${medal}</td>
                <td class="pres-teacher-name">${t.name}</td>
                <td class="pres-avg">
                    <div class="pres-rating-bar">
                        <div class="pres-rating-fill" style="width: ${(t.average / 5) * 100}%"></div>
                    </div>
                    <span>${t.average.toFixed(2)}</span>
                </td>
                <td class="pres-votes">${t.totalVotes}</td>
            </tr>
        `;
    });

    const leaderboardHTML = `
        <div class="pres-leaderboard">
            <h3><i class="fas fa-crown"></i> Top 10 Leaderboard</h3>
            <table class="pres-table">
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Teacher</th>
                        <th>Average Rating</th>
                        <th>Votes</th>
                    </tr>
                </thead>
                <tbody>
                    ${leaderboardRows}
                </tbody>
            </table>
        </div>
    `;

    // Export buttons
    const exportHTML = `
        <div class="pres-export-bar">
            <button class="pres-export-btn pres-json" onclick="exportJSON()">
                <i class="fas fa-file-code"></i> Download JSON
            </button>
            <button class="pres-export-btn pres-csv" onclick="exportCSV()">
                <i class="fas fa-file-csv"></i> Download CSV
            </button>
            <button class="pres-export-btn pres-pdf" onclick="exportPDF()">
                <i class="fas fa-file-pdf"></i> Download PDF
            </button>
        </div>
    `;

    panel.innerHTML = `
        <div class="pres-header">
            <h2><i class="fas fa-presentation"></i> 🎯 Presentation Mode</h2>
            <button class="pres-close-btn" onclick="disablePresentationMode()">
                <i class="fas fa-times"></i> Close
            </button>
        </div>
        ${statsHTML}
        ${leaderboardHTML}
        ${exportHTML}
    `;

    // Show the panel
    panel.classList.add('active');
    presentationActive = true;

    // Update toggle button text
    const toggleBtn = document.getElementById('presentationToggleBtn');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fas fa-times-circle"></i> Exit Presentation';
        toggleBtn.classList.add('pres-active');
    }

    // Animate stat counters
    setTimeout(() => animateCounters(), 200);
}

function disablePresentationMode() {
    const panel = document.getElementById('presentationPanel');
    if (panel) {
        panel.classList.remove('active');
    }
    presentationActive = false;

    const toggleBtn = document.getElementById('presentationToggleBtn');
    if (toggleBtn) {
        toggleBtn.innerHTML = '<i class="fas fa-play-circle"></i> Presentation Mode';
        toggleBtn.classList.remove('pres-active');
    }
}

function togglePresentationMode() {
    if (presentationActive) {
        disablePresentationMode();
    } else {
        enablePresentationMode();
    }
}


// ==========================================
// 7. ANIMATED COUNTER HELPER
// Smoothly counts up numbers in stat cards
// ==========================================
function animateCounters() {
    const counters = document.querySelectorAll('.pres-stat-value[data-target]');
    counters.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const suffix = counter.getAttribute('data-suffix') || '';
        const duration = 1500; // ms
        const startTime = performance.now();

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);

            counter.textContent = (suffix === '%')
                ? (eased * target).toFixed(1) + suffix
                : current.toLocaleString() + suffix;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = (suffix === '%')
                    ? target + suffix
                    : target.toLocaleString() + suffix;
            }
        }

        requestAnimationFrame(updateCounter);
    });
}
