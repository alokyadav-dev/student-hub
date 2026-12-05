# 🎓 Student Hub

**Your Academic Life, Organized in One Place.**

Student Hub is a modern, responsive student productivity web application designed to simplify academic management. It brings attendance tracking, sessional marks, study progress, and job application deadlines together in one centralized dashboard.

Built with React and Firebase, Student Hub provides a personalized experience with secure Google authentication, cloud data storage, and Light/Dark themes.

🌐 **Live Demo:** [Student Hub](https://student-hub-alokyadav.vercel.app/)

---

## ✨ Features

### 📊 Dashboard
- Overall attendance percentage with a visual progress ring.
- Attendance trend visualization.
- Subject-wise attendance and marks overview.
- Upcoming exam countdown.
- Job deadlines and recently expiring opportunities.

### 📚 Subject Management
- Add, edit, and delete academic subjects.
- Organize B.Tech subjects with five units each.
- Maintain a centralized subject list.

### 📅 Attendance Tracker
- Mark attendance as Present, Absent, or No Class.
- Calculate subject-wise attendance percentages.
- Smart bunk calculator to determine how many classes can be missed.
- Get recommendations on how many consecutive classes are needed to reach the 75% attendance target.
- View and edit complete attendance history.

### 📝 Sessional Marks
- Track CT-1, CT-2, and assignment marks.
- Monitor subject-wise academic performance.
- Performance indicators: Safe, Improve, and Danger.

### 📖 Study Progress Tracker
- Track completed units for every subject.
- Maintain personal notes for individual units.
- Monitor academic progress systematically.

### 💼 Job & Deadline Tracker
- Save job and internship opportunities from platforms like LinkedIn and Naukri.
- Add application links and expiry dates.
- Identify active, expiring soon, and expired opportunities.

### 🎨 User Experience
- Modern and responsive interface.
- Light and Dark themes.
- Google authentication.
- Loading indicators and user feedback.
- Demo data support to explore application features.
- Option to clear sample data.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development server and build tool |
| React Router DOM | Client-side routing |
| JavaScript | Application logic |
| CSS | Responsive styling and themes |
| Firebase Authentication | Google Sign-in |
| Cloud Firestore | Cloud database |
| Vercel | Deployment and hosting |
| Git & GitHub | Version control |

---

## 🏗️ Application Architecture

Student Hub uses a serverless architecture with Firebase handling authentication and database operations.

- **Frontend:** React application built using Vite.
- **Authentication:** Firebase Authentication with Google Sign-in.
- **Database:** Cloud Firestore for persistent user data.
- **Hosting:** Vercel for production deployment.

Each authenticated user has an isolated data space under:

`users/{uid}/...`

Firestore security rules ensure that authenticated users can access only their own documents.

---

## 📁 Project Structure

```text
student-hub/
│
├── public/
│
├── src/
│   ├── components/
      ├──ConfirmDialog.jsx
      ├── EmptyState.jsx
      ├── ErrorBoundary.jsx
      ├── Icon.jsx
      ├── JobCard.jsx
      ├── Loader.jsx
      ├── Navbar.jsx
      ├── ProtectedRoute.jsx
      ├── Ring.jsx
      ├── SubjectCard.jsx
      └── Toast.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── pages/
│   │   ├── Login
│   │   ├── Home
│   │   ├── Subjects
│   │   ├── Attendance
│   │   ├── Jobs
│   │   ├── Marks
│   │   └── Study
│   │
│   ├── utils/
│   ├── App.jsx
│   ├── main.jsx
│   ├── firebase.js
│   └── index.css
│
├── .env
├── .gitignore
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

Follow these steps to run Student Hub locally.

### Prerequisites

- Node.js (LTS version)
- npm
- Firebase account

### 1. Clone the Repository

```bash
git clone https://github.com/alokyadav-dev/student-hub.git
```

### 2. Navigate to the Project

```bash
cd student-hub
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

1. Create a project in [Firebase Console](https://console.firebase.google.com/).
2. Enable Google Sign-in in Firebase Authentication.
3. Create a Cloud Firestore database.
4. Register a Firebase Web App.
5. Copy your Firebase configuration.

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Add your corresponding Firebase configuration values.

**Note:** Never commit your `.env` file or private credentials to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

---

## 🔐 Firestore Security Rules

Student Hub uses user-specific Firestore document paths and authentication-based access control.

Example security rules:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;
    }
  }
}
```

Publish these rules in Firebase Console under Firestore Database → Rules.

---

## ☁️ Deployment

Student Hub is deployed using **Vercel**.

To deploy your own instance:

1. Push the project repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/).
3. Add all six Firebase environment variables in Project Settings → Environment Variables.
4. Deploy the application.
5. Add your deployment domain to Firebase Authentication's Authorized Domains.

The project includes a `vercel.json` configuration to support client-side routing and page refreshes.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Generate the production build |
| `npm run preview` | Preview the production build locally |

---

## 🔮 Future Scope & Development Roadmap

Student Hub is envisioned as a comprehensive academic management platform. Future development will focus on expanding its capabilities through AI integration, teacher management, and role-based access control.

### Phase 1: AI-Powered Student Assistance
- AI chatbot to help students with academic queries.
- Personalized study recommendations.
- AI-powered learning assistance and subject guidance.
- Academic performance analysis.

### Phase 2: Teacher Portal
- Dedicated teacher authentication and dashboard.
- Manage assigned subjects and classes.
- Monitor student attendance and academic performance.
- Manage sessional marks and academic records.

### Phase 3: Role-Based Access Control
- Separate Student, Teacher, and Admin roles.
- Permission-based access to application features.
- Secure access to role-specific academic information.
- Centralized user and academic management.

### Phase 4: Smart Academic Management
- AI-powered academic assistant for different user roles.
- Timetable integration and automated attendance tracking.
- Smart notifications for exams, assignments, and deadlines.
- Advanced academic analytics and reporting.

---

## 👨‍💻 Developer

**Alok Yadav**

B.Tech Computer Science & Engineering Student  
Aspiring Full Stack Developer

- **GitHub:** [@alokyadav-dev](https://github.com/alokyadav-dev)
- **Project Repository:** [Student Hub](https://github.com/alokyadav-dev/student-hub)
- **Live Application:** [Student Hub](https://student-hub-alokyadav.vercel.app/)

---

⭐ If you find this project useful, consider giving it a star on GitHub.

**Built with ❤️ to make student life more organized and productive.**