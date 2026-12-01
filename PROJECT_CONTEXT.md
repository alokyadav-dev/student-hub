# PROJECT CONTEXT — STUDENT HUB

## 1. PROJECT INFORMATION

**PROJECT:** Student Hub (College Mini Project)

**STACK:**
- React (Vite, JavaScript only, no TypeScript)
- React Router DOM
- Firebase Authentication (Google Sign-in)
- Cloud Firestore
- Plain CSS only (`src/index.css`)
- No Tailwind CSS or UI libraries
- Responsive and mobile-friendly design
- Clean modern card-based UI

**USER LEVEL:** Beginner.

### Coding Instructions
- Keep code simple and beginner-friendly.
- Use short comments wherever helpful.
- Always provide COMPLETE code for every file you create or modify.
- Mention the exact file path above every code block.
- Mention any required npm install command.
- Never provide incomplete code snippets when a complete file is requested.
- Explain the purpose and working of important code.
- Do not modify anything that I have not asked you to change.
- Check existing code before modifying it.
- Preserve all existing working functionality.

---

## 2. PROJECT FEATURES

1. Google Authentication.
2. Subjects management (name, code, units; no teacher name).
3. Attendance management:
   - Present / Absent / No class per date.
   - Attendance percentage.
   - 75% attendance calculator.
   - Bunk calculator.
   - Attendance history.
4. Job dashboard with expiry tracking.
5. Sessional marks management with performance zones.
6. Study tracker:
   - Unit checklist.
   - One note per unit.
7. Home dashboard:
   - Overall summary.
   - Exam countdown.

---

## 3. FOLDER STRUCTURE

```text
student-hub/
│
├── .env
├── .gitignore
├── vercel.json
├── index.html
├── package.json
├── PROJECT_CONTEXT.md
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── firebase.js
    │
    ├── context/
    │   └── AuthContext.jsx
    │
    ├── components/
    │   ├── Navbar.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── Loader.jsx
    │   ├── SubjectCard.jsx
    │   └── JobCard.jsx
    │
    ├── pages/
    │   ├── Login.jsx
    │   ├── Home.jsx
    │   ├── Subjects.jsx
    │   ├── Attendance.jsx
    │   ├── Jobs.jsx
    │   ├── Marks.jsx
    │   └── Study.jsx
    │
    └── utils/
        ├── dates.js
        ├── attendance.js
        ├── zones.js
        └── sampleData.js
```

---

## 4. DEVELOPMENT RULES

1. All Firebase/Firestore calls must live ONLY in `src/firebase.js`.
2. Pages must import Firebase functions from `src/firebase.js`.
3. Whenever `firebase.js` is modified, return the complete updated file and preserve all existing functions.
4. Firebase configuration must use `import.meta.env.VITE_FIREBASE_*` variables.
5. Every user's data must be stored under `users/{uid}/...`.
6. Dates must be stored as `YYYY-MM-DD` strings.
7. Date comparisons must use local time, not UTC, to avoid timezone bugs.
8. Every page must have:
   - Loading state.
   - Empty state.
   - Error message.
9. Pure JavaScript logic must live in `src/utils/`. No Firebase calls inside utility files.
10. Reuse CSS classes from `index.css`:
    - card
    - button
    - input
    - badge-green
    - badge-yellow
    - badge-red
    - progress bar
11. Keep the application responsive, especially at 375px mobile width.
12. Do not introduce unnecessary dependencies or libraries.
13. Do not recreate files or overwrite existing working code unnecessarily.

---

## 5. FIRESTORE DATA MODEL

### Subjects

`users/{uid}/subjects/{subjectId}`

Fields:
- name
- code
- units (number, default 5)
- createdAt

### Attendance

`users/{uid}/attendance/{subjectId}_{date}`

Fields:
- subjectId
- date
- status (`present` | `absent` | `noclass`)

### Jobs

`users/{uid}/jobs/{jobId}`

Fields:
- title
- company
- link
- platform
- expiryDate
- status (`saved` | `applied` | `interview` | `offer` | `rejected`)
- notes
- createdAt

### Marks

`users/{uid}/marks/{markId}`

Fields:
- subjectId
- examName
- obtained
- max

### Study Units

`users/{uid}/units/{subjectId}_{unitNumber}`

Fields:
- subjectId
- unitNumber
- done (boolean)
- note

### Settings

`users/{uid}/settings/main`

Fields:
- examDate

---

## 6. APPLICATION LOGIC

### Attendance Calculation

Target attendance: 75%.

- present = count of `present`
- absent = count of `absent`
- `noclass` is ignored.
- total = present + absent

Percentage:

`percent = total > 0 ? (present / total) * 100 : 0`

Bunk calculator:

`canBunk = max(0, floor(4 * present / 3) - total)`

Classes required:

`mustAttend = max(0, 3 * total - 4 * present)`

Attendance status:
- `none`: total is 0
- `green`: percentage >= 80
- `yellow`: percentage >= 75 and < 80
- `red`: percentage < 75

### Marks Zones

Calculate:

`percent = (total obtained / total max) * 100`

Zones:
- Green: >= 75
- Yellow: 50 to 74.99
- Red: < 50

Labels:
- Green = Safe
- Yellow = Improve
- Red = Danger

### Job Expiry

Calculate daysLeft using local dates.

- daysLeft < 0 = Expired
- daysLeft = 0 to 2 = Expiring soon
- daysLeft > 2 = Active

---

## 7. CURRENT PROJECT PROGRESS

### Completed Setup

- [x] Node.js installed.
- [x] VS Code installed.
- [x] Git installed.
- [x] Firebase project created.
- [x] Google Authentication enabled.
- [x] Firestore database created.
- [x] Firebase Web App registered.
- [x] React + Vite project created.
- [x] Firebase and react-router-dom installed.
- [x] Git initialized.
- [x] `.env` file created.
- [x] All six Firebase configuration values added to `.env`.
- [x] `PROJECT_CONTEXT.md` created.

### Build Progress

- [ x] Step 1: Base app, routing and styling.
- [x ] Step 2: Firebase + Google login.
- [ x] Step 3: Subjects management.
- [ x] Step 4: Attendance + bunk calculator + history.
- [ x] Step 5: Job dashboard with expiry.
- [ x] Step 6: Sessional marks with zones.
- [ ] Step 7: Study tracker with unit notes.
- [ ] Step 8: Home dashboard.
- [ ] Step 9: Sample data, cleanup and polish.
- [ ] Step 10: Firestore security rules.
- [ ] Step 11: GitHub push.
- [ ] Step 12: Vercel deployment.
- [ ] Step 13: Final testing, viva and report.

### STATUS

STATUS

Done:
- Setup S1-S5
- Step 1: Base app, routing and styling
-Step 2.
step 3.
Step 4
Step 5
step 6  
step 7
step 8
step 9
step 10

Next:  Next: Step 11
---

## 8. DEVELOPMENT WORKFLOW

Follow the Student Hub: A to Z Build Guide PDF strictly.

1. Complete steps in the given order.
2. Never skip any step.
3. Work on ONE step at a time.
4. First inspect existing files before making changes.
5. Explain what needs to be done in beginner-friendly Hinglish.
6. Provide complete code with exact file paths.
7. Wait for my confirmation after each step.
8. I will apply the code and test it.
9. If the test passes, update the STATUS section.
10. Then guide me through Git add and commit.

Git commands after each completed step:

```bash
git add .
git commit -m "step name done"
```

Do not move to the next step until I confirm the current step is working.

---

## 9. ERROR HANDLING

If an error occurs:

- Ask for the exact terminal or browser console error if not provided.
- Inspect the complete relevant file.
- Explain the root cause in simple language.
- Provide the complete corrected file.
- Do not change unrelated files or functionality.

Do not guess fixes without inspecting the relevant code.

---

## 10. NEW CHAT CONTINUATION INSTRUCTIONS

I am continuing my Student Hub project from a previous ChatGPT conversation.

When starting a new chat, I may attach:

1. Complete project ZIP.
2. Student Hub: A to Z Build Guide PDF.
3. This `PROJECT_CONTEXT.md` file.

Your responsibilities:

- Read this PROJECT_CONTEXT.md first.
- Inspect the uploaded project ZIP and understand the existing code.
- Read the A to Z Build Guide PDF.
- Identify the actual completed and pending steps.
- Do not recreate or overwrite existing work unnecessarily.
- Follow the PDF step by step.
- Give me only ONE step at a time.
- Explain everything in beginner-friendly Hinglish.
- Give complete code with exact file paths whenever files need changes.
- Check existing code before suggesting modifications.
- Wait for my confirmation before moving to the next step.
- Continue from the actual current project progress.

**Important:** Never assume a step is complete just because it is listed here. Verify the existing files and ask me if the actual progress is unclear.

---

## 11. SECURITY RULES

- Never expose Firebase configuration secrets unnecessarily.
- Never include `.env` in GitHub commits or shared ZIP files.
- Keep `.env` inside `.gitignore`.
- Use Firebase Firestore security rules to restrict each user's data to their own UID.
- Do not ask me to paste private credentials into public repositories.

**PROJECT GOAL:** Build a complete, working, responsive Student Hub application that I can demonstrate as my college mini project and explain confidently in my viva.