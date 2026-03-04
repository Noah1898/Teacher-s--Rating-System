/* ==========================================
   DYNAMIC FORM LOGIC - NEW ARCHITECTURE
   Complete dropdown logic connecting to localStorage
   ========================================== */

class DynamicRatingForm {
    constructor() {
        console.log('🚀 Initializing DynamicRatingForm for Redesign...');
        this.formData = {
            institutionId: '',
            institutionType: '', // 'school' | 'college'
            deptOrClass: '',
            semester: '', // college only
            subject: '',
            teacher: '',
            rating: 0,
            feedback: ''
        };
        this.cache = {
            institutions: []
        };
        this.initialize();
    }

    initialize() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupListeners());
        } else {
            this.setupListeners();
        }
    }

    setupListeners() {
        const instSelect = document.getElementById('formInstitution');
        const deptSelect = document.getElementById('formDept');
        const semSelect = document.getElementById('formSemester');
        const subSelect = document.getElementById('formSubject');
        const tSelect = document.getElementById('formTeacher');

        if (instSelect) instSelect.addEventListener('change', (e) => this.handleInstChange(e));
        if (deptSelect) deptSelect.addEventListener('change', (e) => this.handleDeptChange(e));
        if (semSelect) semSelect.addEventListener('change', (e) => this.handleSemChange(e));
        if (subSelect) subSelect.addEventListener('change', (e) => this.handleSubChange(e));
        if (tSelect) tSelect.addEventListener('change', (e) => {
            this.formData.teacher = e.target.value;
            this.updateNextStepState();
            this.updateStepUI(6);
        });

        const ratingInputs = document.querySelectorAll('input[name="newRating"]');
        ratingInputs.forEach(radio => radio.addEventListener('change', (e) => this.handleRatingChange(e)));

        const feedbackArea = document.getElementById('newFeedback');
        if (feedbackArea) feedbackArea.addEventListener('input', (e) => this.updateCharCount(e));

        const ratingForm = document.getElementById('newRatingForm');
        if (ratingForm) ratingForm.addEventListener('submit', (e) => this.handleFormSubmit(e));

        this.loadInstitutions();
    }

    // ========== DYNAMIC DROPDOWNS ===========

    loadInstitutions() {
        try {
            const saved = JSON.parse(localStorage.getItem('institutions') || '[]');
            this.cache.institutions = saved;

            const instSelect = document.getElementById('formInstitution');
            if (!instSelect) return;

            instSelect.innerHTML = '<option value="" disabled selected>Select Institution</option>';

            this.cache.institutions.forEach(inst => {
                const opt = document.createElement('option');
                opt.value = inst.id;
                opt.textContent = inst.name;
                instSelect.appendChild(opt);
            });
            this.updateStepUI(1);
        } catch (e) {
            console.error("Error loading institutions", e);
        }
    }

    getInstitutionData() {
        return this.cache.institutions.find(i => i.id === this.formData.institutionId);
    }

    handleInstChange(e) {
        this.formData.institutionId = e.target.value;
        const inst = this.getInstitutionData();
        this.formData.institutionType = inst ? inst.type : '';

        // Reset downstream
        this.clearDropdown('formDept', 'Select Dept / Class');
        this.clearDropdown('formSemester', 'Select a semester', true);
        this.clearDropdown('formSubject', 'Select a subject', true);
        this.clearDropdown('formTeacher', 'Select a teacher', true);

        this.formData.deptOrClass = '';
        this.formData.semester = '';
        this.formData.subject = '';
        this.formData.teacher = '';

        // UI Adjustments
        const semContainer = document.getElementById('semesterFieldContainer');
        if (this.formData.institutionType === 'school') {
            if (semContainer) semContainer.style.display = 'none';
        } else {
            if (semContainer) semContainer.style.display = 'block';
        }

        this.populateDeptsOrClasses();
        this.updateNextStepState();
        this.updateStepUI(2);
    }

    populateDeptsOrClasses() {
        const select = document.getElementById('formDept');
        const inst = this.getInstitutionData();
        if (!inst || !inst.data) return;

        Object.keys(inst.data).forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = key;
            select.appendChild(opt);
        });
        select.disabled = false;
    }

    handleDeptChange(e) {
        this.formData.deptOrClass = e.target.value;
        this.clearDropdown('formSemester', 'Select a semester', true);
        this.clearDropdown('formSubject', 'Select a subject', true);
        this.clearDropdown('formTeacher', 'Select a teacher', true);

        this.formData.semester = '';
        this.formData.subject = '';
        this.formData.teacher = '';

        if (this.formData.institutionType === 'school') {
            this.populateSubjects();
            this.updateStepUI(3); // Schools skip semester directly to sumbject
        } else {
            this.populateSemesters();
            this.updateStepUI(3);
        }
        this.updateNextStepState();
    }

    populateSemesters() {
        const select = document.getElementById('formSemester');
        const inst = this.getInstitutionData();
        if (!inst) return;

        const deptData = inst.data[this.formData.deptOrClass];
        if (deptData) {
            Object.keys(deptData).forEach(sem => {
                const opt = document.createElement('option');
                opt.value = sem;
                opt.textContent = "Semester " + sem;
                select.appendChild(opt);
            });
            select.disabled = false;
        }
    }

    handleSemChange(e) {
        this.formData.semester = e.target.value;
        this.clearDropdown('formSubject', 'Select a subject', true);
        this.clearDropdown('formTeacher', 'Select a teacher', true);

        this.formData.subject = '';
        this.formData.teacher = '';

        this.populateSubjects();
        this.updateNextStepState();
        this.updateStepUI(4);
    }

    populateSubjects() {
        const select = document.getElementById('formSubject');
        const inst = this.getInstitutionData();
        if (!inst) return;

        let subjectData;
        if (this.formData.institutionType === 'school') {
            subjectData = inst.data[this.formData.deptOrClass].subjects;
        } else {
            subjectData = inst.data[this.formData.deptOrClass][this.formData.semester].subjects;
        }

        if (subjectData) {
            Object.keys(subjectData).forEach(sub => {
                const opt = document.createElement('option');
                opt.value = sub;
                opt.textContent = sub;
                select.appendChild(opt);
            });
            select.disabled = false;
        }
    }

    handleSubChange(e) {
        this.formData.subject = e.target.value;
        this.clearDropdown('formTeacher', 'Select a teacher');
        this.formData.teacher = '';

        this.populateTeachers();
        this.updateNextStepState();
        this.updateStepUI(5);
    }

    populateTeachers() {
        const select = document.getElementById('formTeacher');
        const inst = this.getInstitutionData();
        if (!inst) return;

        let teacherList = [];
        if (this.formData.institutionType === 'school') {
            teacherList = inst.data[this.formData.deptOrClass].subjects[this.formData.subject];
        } else {
            teacherList = inst.data[this.formData.deptOrClass][this.formData.semester].subjects[this.formData.subject];
        }

        if (teacherList && Array.isArray(teacherList)) {
            teacherList.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t;
                opt.textContent = t;
                select.appendChild(opt);
            });
            select.disabled = false;
        }
    }

    clearDropdown(id, defaultText, disable = false) {
        const select = document.getElementById(id);
        if (select) {
            select.innerHTML = `<option value="" disabled selected>${defaultText}</option>`;
            if (disable) select.disabled = true;
        }
    }

    updateStepUI(stepNumber) {
        const steps = document.querySelectorAll('.progress-step');
        steps.forEach((step, index) => {
            if (index < stepNumber) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }

    updateNextStepState() {
        const submitBtn = document.querySelector('.submit-rating-btn');
        if (submitBtn) {
            let allFilled = false;
            if (this.formData.institutionType === 'school') {
                allFilled = this.formData.institutionId && this.formData.deptOrClass &&
                    this.formData.subject && this.formData.teacher;
            } else {
                allFilled = this.formData.institutionId && this.formData.deptOrClass &&
                    this.formData.semester && this.formData.subject && this.formData.teacher;
            }

            if (allFilled) {
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                submitBtn.style.cursor = 'pointer';
            } else {
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.5';
                submitBtn.style.cursor = 'not-allowed';
            }
        }
    }

    // ========== OTHER EVENT HANDLERS ==========

    handleRatingChange(event) {
        const rating = event.target.value;
        this.formData.rating = parseInt(rating);
        this.updateRatingDisplay(rating);
    }

    updateCharCount(event) {
        const count = event.target.value.length;
        const charCounter = document.getElementById('charCounter');
        if (charCounter) charCounter.textContent = count;
        this.formData.feedback = event.target.value;
    }

    updateRatingDisplay(rating) {
        const display = document.getElementById('ratingFeedback');
        if (display) {
            const texts = ['Very Poor', 'Poor', 'Average', 'Good', 'Excellent'];
            display.textContent = texts[rating - 1] || 'Select a rating';
        }
    }

    handleFormSubmit(event) {
        event.preventDefault();
        if (!this.validateForm()) {
            this.showError('Please fill in all required fields including rating and feedback!');
            return;
        }
        this.submitFormData();
    }

    validateForm() {
        if (this.formData.institutionType === 'school') {
            if (!this.formData.institutionId || !this.formData.deptOrClass || !this.formData.subject || !this.formData.teacher) return false;
        } else {
            if (!this.formData.institutionId || !this.formData.deptOrClass || !this.formData.semester || !this.formData.subject || !this.formData.teacher) return false;
        }
        if (this.formData.rating < 1 || this.formData.rating > 5) return false;
        if (!this.formData.feedback || this.formData.feedback.trim() === '') return false;
        return true;
    }

    submitFormData() {
        const submitBtn = document.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        try {
            // Save the rating linked to the institution DB
            const finalPayload = {
                id: 'rating_' + Date.now(),
                timestamp: new Date().toISOString(),
                ...this.formData
            };

            const ratings = JSON.parse(localStorage.getItem('teacherRatings') || '[]');
            ratings.push(finalPayload);
            localStorage.setItem('teacherRatings', JSON.stringify(ratings));
        } catch (e) {
            console.warn('⚠️ Failed to save rating locally', e);
        }

        // simulate server response
        setTimeout(() => {
            if (window.closeRateTeacher) window.closeRateTeacher();
            if (window.openModal) window.openModal('successModal');
            this.resetForm();
            setTimeout(() => {
                if (window.closeSuccess) window.closeSuccess();
                if (submitBtn) submitBtn.disabled = false;
            }, 2000);
        }, 500);
    }

    resetForm() {
        const form = document.getElementById('newRatingForm');
        if (form) form.reset();
        this.formData = {
            institutionId: '', institutionType: '', deptOrClass: '',
            semester: '', subject: '', teacher: '', rating: 0, feedback: ''
        };
        const semContainer = document.getElementById('semesterFieldContainer');
        if (semContainer) semContainer.style.display = 'block';

        this.clearDropdown('formDept', 'Select Dept / Class', true);
        this.clearDropdown('formSemester', 'Select a semester', true);
        this.clearDropdown('formSubject', 'Select a subject', true);
        this.clearDropdown('formTeacher', 'Select a teacher', true);

        this.updateStepUI(1);
        this.updateRatingDisplay(0);
        const charCounter = document.getElementById('charCounter');
        if (charCounter) charCounter.textContent = '0';
        this.updateNextStepState();
    }

    showError(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-error';
        alertDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        alertDiv.style.cssText = `
            position: fixed; top: 20px; right: 20px; background: #E74C3C;
            color: white; padding: 16px 20px; border-radius: 8px; z-index: 9999;
        `;
        document.body.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 3000);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { window.dynamicRatingForm = new DynamicRatingForm(); });
} else {
    window.dynamicRatingForm = new DynamicRatingForm();
}
