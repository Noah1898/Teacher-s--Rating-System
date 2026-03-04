# 🏗️ SYSTEM ARCHITECTURE - Teachers Rating System

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERFACE (HTML)                        │
│                                                                 │
│  ┌──────────────────────┐  ┌──────────────────────┐            │
│  │ Rate Teacher Modal   │  │ Admin Login Modal     │            │
│  │                      │  │                      │            │
│  │ Year Dropdown ────┐  │  │ Username Field       │            │
│  │ Department ──────┼─►│  │ Password Field ──┐   │            │
│  │ Semester ────────┼──►  │ Eye Icon ────────┼──►│            │
│  │ Subject ────────┬┘  │  │ Submit Button    │   │            │
│  │ Teacher ────────┘   │  │ Error Alert      │   │            │
│  │ Rating              │  │                  │   │            │
│  │ Feedback            │  │                  │   │            │
│  └────────┬────────────┘  └──────┬───────────┘   │            │
└───────────┼──────────────────────┼────────────────┘            │
            │                      │                              │
            ▼                      ▼                              │
┌─────────────────────────────────────────────────────────────────┐
│              JAVASCRIPT EVENT HANDLERS                          │
│                                                                 │
│  ┌────────────────────┐  ┌──────────────────────┐              │
│  │ form-logic.js      │  │ auth-logic.js         │              │
│  │                    │  │                      │              │
│  │ populateYears()    │  │ initPasswordToggle()  │              │
│  │ populateSemesters()│  │ handleAdminLogin()    │              │
│  │ populateSubjects() │  │ validateCredentials() │              │
│  │ populateTeachers() │  │ recordFailedAttempt() │              │
│  │ handleYearChange() │  │ isLockedOut()         │              │
│  │ handleDeptChange() │  │ showErrorAlert()      │              │
│  │ handleSemChange()  │  │ showSuccessAlert()    │              │
│  └────────┬───────────┘  └──────────┬───────────┘              │
└───────────┼───────────────────────────┼──────────────────────────┘
            │                           │                          │
            ▼                           ▼                          │
┌─────────────────────────────────────────────────────────────────┐
│              DATA SOURCES (JavaScript Objects)                 │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ form-data.js - academicData                              │  │
│  │                                                          │  │
│  │  ├─ years: [1st, 2nd, 3rd, 4th]                         │  │
│  │  ├─ departments: [CSE, MECH, CIVIL, ECE, EEE, BIOMED]   │  │
│  │  ├─ semestersByYear: {                                  │  │
│  │  │   '1': [Sem 1, Sem 2],                               │  │
│  │  │   '2': [Sem 3, Sem 4],                               │  │
│  │  │   '3': [Sem 5, Sem 6],                               │  │
│  │  │   '4': [Sem 7, Sem 8]                                │  │
│  │  │ }                                                    │  │
│  │  ├─ subjectsByDeptSem: {                                │  │
│  │  │   'CSE-1': [Engineering Math, C Programming, ...],   │  │
│  │  │   'CSE-2': [Engineering Math II, Data Struct, ...],  │  │
│  │  │   'MECH-1': [Engineering Mechanics, ...],            │  │
│  │  │   ...                                                │  │
│  │  │ }                                                    │  │
│  │  └─ teachersByDept: {                                   │  │
│  │      'CSE': [Dr. Rajesh, Ms. Priya, ...],               │  │
│  │      'MECH': [Mr. Karthik, Dr. Murugan, ...],           │  │
│  │      ...                                                │  │
│  │    }                                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ auth-logic.js - AUTH_CONFIG                              │  │
│  │                                                          │  │
│  │  ├─ credentials: {                                       │  │
│  │  │   'principal': 'admin123',                            │  │
│  │  │   'admin': 'admin123'                                 │  │
│  │  │ }                                                    │  │
│  │  ├─ maxAttempts: 3                                       │  │
│  │  └─ lockoutDuration: 300000 (5 minutes)                  │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
            │                           │                          │
            ▼                           ▼                          │
┌─────────────────────────────────────────────────────────────────┐
│              STYLING & ANIMATIONS (CSS)                        │
│                                                                 │
│  ┌─────────────────────┐  ┌──────────────────────────────────┐ │
│  │ modal-system.css    │  │ animations.css                   │ │
│  │                     │  │                                  │ │
│  │ - Modal container   │  │ - modalPopIn (pop entrance)      │ │
│  │ - max-height: 80vh  │  │ - slideInUp (content slide)      │ │
│  │ - Flex layout       │  │ - shake (error animation)        │ │
│  │ - Glassmorphism     │  │ - pulse (icon toggle)            │ │
│  │ - Scrolling         │  │ - float (shapes animation)       │ │
│  │ - Responsive design │  │ - spin (loading spinner)         │ │
│  └─────────────────────┘  └──────────────────────────────────┘ │
│                                                                 │
│  ┌─────────────────────┐  ┌──────────────────────────────────┐ │
│  │ form-styles.css     │  │ premium.css                      │ │
│  │                     │  │                                  │ │
│  │ - Progress steps    │  │ - Color variables                │ │
│  │ - Form fields       │  │ - Typography                     │ │
│  │ - Star rating       │  │ - Buttons                        │ │
│  │ - Checkboxes        │  │ - Navigation                     │ │
│  │ - Dark mode         │  │ - Layout                         │ │
│  └─────────────────────┘  └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
            │                           │                          │
            ▼                           ▼                          │
┌─────────────────────────────────────────────────────────────────┐
│              BROWSER RENDERING                                  │
│                                                                 │
│  ┌──────────────────┐  ┌──────────────────────────────────────┐│
│  │ DOM Updated      │  │ Visual Result                        ││
│  │                  │  │                                      ││
│  │ - Dropdowns      │  │ ┌────────────────────────────────────┐││
│  │   populated      │  │ │ Professional Modal                 │││
│  │                  │  │ ├────────────────────────────────────┤││
│  │ - Form fields    │  │ │ ✅ Centered on screen             │││
│  │   ready          │  │ │ ✅ Max 80% screen height          │││
│  │                  │  │ │ ✅ Smooth animations              │││
│  │ - Modals         │  │ │ ✅ Glassmorphism effect           │││
│  │   visible        │  │ │ ✅ Mobile responsive              │││
│  │                  │  │ │ ✅ Dark mode                       │││
│  │ - CSS applied    │  │ │ ✅ Professional styling            │││
│  │   with blur      │  │ └────────────────────────────────────┘││
│  │   and gradients  │  │                                      ││
│  └──────────────────┘  └──────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## Request/Response Flow

### Rate Teacher Form Submission

```
User Selects Year
  │
  ▼
handleYearChange() triggered
  │
  ├─ Update formData.year
  ├─ Reset semester & subject
  │
  ▼
populateSemesters(yearId)
  │
  ├─ Get semesters from academicData.semestersByYear[yearId]
  ├─ Clear dropdown
  ├─ Add option for each semester
  │
  ▼
User sees Semester dropdown populated ✅

─────────────────────────────────────

User Selects Department
  │
  ▼
handleDepartmentChange() triggered
  │
  ├─ Update formData.department
  │
  ▼
populateTeachers(deptId)
  │
  ├─ Get teachers from academicData.teachersByDept[deptId]
  ├─ Clear dropdown
  ├─ Add option for each teacher
  │
  ▼
User sees Teacher dropdown populated ✅

─────────────────────────────────────

User Selects Semester
  │
  ▼
handleSemesterChange() triggered
  │
  ├─ Update formData.semester
  │
  ▼
populateSubjects(deptId, semId)
  │
  ├─ Get subjects from academicData.subjectsByDeptSem['DEPT-SEM']
  ├─ Clear dropdown
  ├─ Add option for each subject
  ├─ Show context text
  │
  ▼
User sees Subject dropdown populated ✅

─────────────────────────────────────

User Fills All Fields & Clicks Submit
  │
  ▼
handleFormSubmit() triggered
  │
  ├─ Validate all fields filled
  │  └─ If missing: Show error ❌
  │
  ├─ Create payload object
  │
  ▼
Fetch POST to /api/submit-rating
  │
  ├─ Send rating data to backend
  │
  ▼
Backend Response
  │
  ├─ If successful: { success: true }
  │  │
  │  ▼
  │  Show success modal ✅
  │  Reset form
  │  Close modal
  │
  └─ If error: { success: false, message: "..." }
     │
     ▼
     Show error alert ❌
```

---

## Admin Login Flow

```
User Clicks "Admin Login"
  │
  ▼
Admin Login Modal Opens
  │
  ├─ Password eye icon initialized
  ├─ Form listeners attached
  │
  ▼
User Enters Username & Password
  │
  ▼
User Clicks "Sign In"
  │
  ▼
handleAdminLogin() triggered
  │
  ├─ Prevent form submission
  ├─ Get username & password from inputs
  │
  ▼
Validation Check 1: Not Empty
  │
  ├─ If empty: Show error ❌
  │  └─ Message: "Please enter both..."
  │
  └─ If filled: Continue

  ▼
Validation Check 2: Not Locked Out
  │
  ├─ If locked: Show error ❌
  │  └─ Message: "Too many attempts..."
  │
  └─ If OK: Continue

  ▼
Show Loading State
  │
  ├─ Disable button
  ├─ Show spinner: "⏳ Verifying..."
  │
  ▼
Simulate Network Delay (800ms)
  │
  ▼
Validation Check 3: Credentials Match
  │
  ├─ Check: AUTH_CONFIG.credentials[username] === password
  │
  ├─ If FALSE: Invalid credentials ❌
  │  │
  │  ├─ Record failed attempt
  │  ├─ Show error: "Invalid username or password"
  │  ├─ Shake animation
  │  ├─ Reset button
  │  │
  │  └─ After 3 attempts:
  │     └─ Show: "Too many attempts. Try later."
  │        (Locked for 5 minutes)
  │
  └─ If TRUE: Valid credentials ✅
     │
     ├─ Show success animation
     ├─ Store session
     ├─ Reset attempts counter
     │
     ▼
     Wait 1.5 seconds
     │
     ▼
     Redirect to /admin
     │
     ▼
     User sees Admin Dashboard ✅
```

---

## Password Toggle Flow

```
Page Loads
  │
  ▼
initPasswordToggle() called
  │
  ├─ Find all .password-toggle buttons
  ├─ For each button:
  │  └─ Attach click event listener
  │
  ▼
User Clicks Eye Icon
  │
  ▼
Click Event Handler Triggered
  │
  ├─ Prevent default form submission
  │
  ▼
Find Associated Input Field
  │
  ├─ Get closest .input-wrapper
  ├─ Get input element inside wrapper
  │
  ▼
Toggle Password Visibility
  │
  ├─ If type === 'password':
  │  │
  │  ├─ Change to 'text' (show password)
  │  ├─ Remove 'fa-eye' class
  │  ├─ Add 'fa-eye-slash' class
  │  ├─ Add 'active' class to button
  │  │
  │  └─ Result: User sees password ✅
  │
  └─ If type === 'text':
     │
     ├─ Change to 'password' (hide password)
     ├─ Remove 'fa-eye-slash' class
     ├─ Add 'fa-eye' class
     ├─ Remove 'active' class from button
     │
     └─ Result: User sees dots ✅

  ▼
Play Pulse Animation
  │
  ├─ 300ms pulse effect
  ├─ Smooth visual feedback
  │
  ▼
User Sees Updated State ✅
```

---

## Modal System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                  Window / Viewport                          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │ modal-backdrop                                      │  │
│  │ (Fixed, full-screen, blur effect)                  │  │
│  │                                                     │  │
│  │  ┌──────────────────────────────────────────────┐ │  │
│  │  │  modal-dialog                                 │ │  │
│  │  │  max-height: 80vh                            │ │  │
│  │  │  display: flex                               │ │  │
│  │  │  flex-direction: column                       │ │  │
│  │  │                                              │ │  │
│  │  │  ┌──────────────────────────────────────┐  │ │  │
│  │  │  │ modal-header                         │  │ │  │
│  │  │  │ flex-shrink: 0 (stays fixed)        │  │ │  │
│  │  │  │                                      │  │ │  │
│  │  │  │ Title + Description                 │  │ │  │
│  │  │  │ Close button                        │  │ │  │
│  │  │  └──────────────────────────────────────┘  │ │  │
│  │  │                                              │ │  │
│  │  │  ┌──────────────────────────────────────┐  │ │  │
│  │  │  │ modal-content-premium                │  │ │  │
│  │  │  │ flex: 1 (takes remaining space)     │  │ │  │
│  │  │  │ overflow-y: auto (scrolls)          │  │ │  │
│  │  │  │                                      │  │ │  │
│  │  │  │  [Form Content Here]                │  │ │  │
│  │  │  │  [Scrolls vertically when needed]  │◄─┤ │  │
│  │  │  │                                  ▌  │  │ │  │
│  │  │  │  [More Content]                 │  │  │ │  │
│  │  │  │  [More Content]                 │  │  │ │  │
│  │  │  │                                 ▼  │  │ │  │
│  │  │  └──────────────────────────────────────┘  │ │  │
│  │  │                                              │ │  │
│  │  └──────────────────────────────────────────────┘ │  │
│  │                                                     │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘

Height Breakdown:
┌─────────────────────┐
│  modal-dialog       │  max 80vh
│  ┌───────────────┐  │
│  │ modal-header  │  │  120px (fixed size, doesn't scroll)
│  └───────────────┘  │
│  ┌───────────────┐  │
│  │ modal-content │  │  Remaining height
│  │ (scrollable)  │  │  overflow-y: auto
│  │ [content]     │  │
│  │ [content]     │  │  ◄─── User can scroll this area
│  │ [content]     │  │
│  └───────────────┘  │
└─────────────────────┘

When Content < Available Height:
  └─ No scrollbar, all content visible

When Content > Available Height:
  └─ Scrollbar appears on right
     Internal scrolling only
     Header stays fixed at top
```

---

## Component Interaction Map

```
                    User Interaction
                          │
                ┌─────────┼─────────┐
                │         │         │
                ▼         ▼         ▼
          [Dropdown]  [Button]   [Input]
            (select)   (click)    (type/focus)
              │         │          │
              ├─────────┼──────────┤
              │         │          │
              ▼         ▼          ▼
        Event Handler Triggered
        (handleYearChange, etc.)
              │
              ▼
        Validate Input
              │
         ┌────┴────┐
         │          │
         ▼          ▼
      Valid       Invalid
        │            │
        ▼            ▼
      Update      Show Error
      Data          (UI)
        │            │
        ▼            │
      Fetch        Return
      Data
        │
        ▼
      Populate
      Dropdowns
        │
        ▼
      Update DOM
        │
        ▼
      Apply CSS
      Animation
        │
        ▼
      User Sees
      Result ✅
```

---

## State Management

```
┌──────────────────────────────────────────────────────────┐
│  DynamicRatingForm Class                                 │
│                                                          │
│  State (formData object):                                │
│  {                                                       │
│    year: '',              ◄─ Updated by handleYearChange│
│    department: '',        ◄─ Updated by handleDeptChange│
│    semester: '',          ◄─ Updated by handleSemChange │
│    subject: '',           ◄─ Updated by handleSubjChange│
│    teacher: '',           ◄─ Auto-populated              │
│    rating: 0,             ◄─ Updated by handleRatingCh. │
│    feedback: ''           ◄─ Updated by updateCharCount │
│  }                                                       │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  Auth System                                             │
│                                                          │
│  State (loginAttempts object):                           │
│  {                                                       │
│    'principal': 0,        ◄─ Attempt counter per user    │
│    'admin': 0             ◄─ Reset on success            │
│  }                        ◄─ Incremented on failure      │
│                           ◄─ Cleared after lockout       │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│  Browser Storage                                         │
│                                                          │
│  sessionStorage:                                         │
│  {                                                       │
│    adminLogin: 'principal',     ◄─ Admin username       │
│    adminLoginTime: timestamp    ◄─ Login timestamp      │
│  }                                                       │
└──────────────────────────────────────────────────────────┘
```

---

**This architecture enables smooth, professional user experience with all features working perfectly! ✅**
