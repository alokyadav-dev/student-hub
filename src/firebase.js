import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

// Firebase configuration from .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Google login
const googleProvider = new GoogleAuthProvider();

export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

// Logout
export function logout() {
  return signOut(auth);
}

/* ---------------- SUBJECTS ----------------
   Path: users/{uid}/subjects/{subjectId}
   Fields: name, code, units, createdAt
-------------------------------------------- */

// Helper: reference to the user's subjects collection
function subjectsRef(uid) {
  return collection(db, "users", uid, "subjects");
}

// Add a new subject. Returns the new document id.
export async function addSubject(uid, data) {
  const docRef = await addDoc(subjectsRef(uid), {
    name: data.name,
    code: data.code || "",
    units: data.units || 5,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// Get all subjects of the user, oldest first
export async function getSubjects(uid) {
  const q = query(subjectsRef(uid), orderBy("createdAt"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Update some fields of a subject (name, code, units)
export function updateSubject(uid, id, data) {
  return updateDoc(doc(db, "users", uid, "subjects", id), data);
}

// Delete a subject
export function deleteSubject(uid, id) {
  return deleteDoc(doc(db, "users", uid, "subjects", id));
}

/* ---------------- ATTENDANCE ----------------
   Path: users/{uid}/attendance/{subjectId}_{date}
   Fields: subjectId, date ('YYYY-MM-DD'), status
   status = 'present' | 'absent' | 'noclass'
---------------------------------------------- */

// Save attendance for one subject on one date.
// Same doc id for the same day, so marking again overwrites.
export function setAttendance(uid, subjectId, date, status) {
  return setDoc(doc(db, "users", uid, "attendance", `${subjectId}_${date}`), {
    subjectId,
    date,
    status,
  });
}

// Get ALL attendance records of the user
export async function getAttendance(uid) {
  const snapshot = await getDocs(collection(db, "users", uid, "attendance"));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Delete one attendance record
export function deleteAttendance(uid, subjectId, date) {
  return deleteDoc(doc(db, "users", uid, "attendance", `${subjectId}_${date}`));
}

/* ---------------- JOBS ----------------
   Path: users/{uid}/jobs/{jobId}
   Fields: title, company, link, platform, expiryDate ('YYYY-MM-DD'),
           status, notes, createdAt
   status = 'saved' | 'applied' | 'interview' | 'offer' | 'rejected'
--------------------------------------- */

// Helper: reference to the user's jobs collection
function jobsRef(uid) {
  return collection(db, "users", uid, "jobs");
}

// Add a new job. Returns the new document id.
export async function addJob(uid, data) {
  const docRef = await addDoc(jobsRef(uid), {
    title: data.title,
    company: data.company,
    link: data.link || "",
    platform: data.platform || "Other",
    expiryDate: data.expiryDate,
    status: data.status || "saved",
    notes: data.notes || "",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// Get all jobs of the user (the page sorts them by expiry date)
export async function getJobs(uid) {
  const q = query(jobsRef(uid), orderBy("createdAt"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Update some fields of a job
export function updateJob(uid, id, data) {
  return updateDoc(doc(db, "users", uid, "jobs", id), data);
}

// Delete a job
export function deleteJob(uid, id) {
  return deleteDoc(doc(db, "users", uid, "jobs", id));
}

/* ---------------- MARKS ----------------
   Path: users/{uid}/marks/{markId}
   Fields: subjectId, examName, obtained, max, createdAt
---------------------------------------- */

// Helper: reference to the user's marks collection
function marksRef(uid) {
  return collection(db, "users", uid, "marks");
}

// Add a new mark. Returns the new document id.
export async function addMark(uid, data) {
  const docRef = await addDoc(marksRef(uid), {
    subjectId: data.subjectId,
    examName: data.examName,
    obtained: data.obtained,
    max: data.max,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// Get all marks of the user, oldest first.
// (Marks without createdAt, like sample data, are placed first.)
export async function getMarks(uid) {
  const snapshot = await getDocs(marksRef(uid));
  const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  list.sort(
    (a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)
  );

  return list;
}

// Update some fields of a mark
export function updateMark(uid, id, data) {
  return updateDoc(doc(db, "users", uid, "marks", id), data);
}

// Delete a mark
export function deleteMark(uid, id) {
  return deleteDoc(doc(db, "users", uid, "marks", id));
}

/* ---------------- UNITS (study tracker) ----------------
   Path: users/{uid}/units/{subjectId}_{unitNumber}
   Fields: subjectId, unitNumber, done (true/false), note
-------------------------------------------------------- */

// Get all saved units of one subject.
// Units the user never touched have no document yet.
export async function getUnits(uid, subjectId) {
  const q = query(
    collection(db, "users", uid, "units"),
    where("subjectId", "==", subjectId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Save one unit. Pass { done } or { note } or both.
// merge: true keeps the other field as it was.
export function saveUnit(uid, subjectId, unitNumber, { done, note }) {
  const data = { subjectId, unitNumber: Number(unitNumber) };
  if (done !== undefined) data.done = done;
  if (note !== undefined) data.note = note;

  return setDoc(
    doc(db, "users", uid, "units", `${subjectId}_${unitNumber}`),
    data,
    { merge: true }
  );
}

/* ---------------- SETTINGS (exam date) ----------------
   Path: users/{uid}/settings/main
   Fields: examDate ('YYYY-MM-DD')
------------------------------------------------------- */

// Get the saved exam date ('' if none is saved yet)
export async function getExamDate(uid) {
  const snapshot = await getDoc(doc(db, "users", uid, "settings", "main"));
  return snapshot.exists() ? snapshot.data().examDate || "" : "";
}

// Save the exam date (an empty string clears it)
export function saveExamDate(uid, date) {
  return setDoc(
    doc(db, "users", uid, "settings", "main"),
    { examDate: date },
    { merge: true }
  );
}