
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Subjects from "./pages/Subjects";
import Attendance from "./pages/Attendance";
import Jobs from "./pages/Jobs";
import Marks from "./pages/Marks";
import Study from "./pages/Study";

function App() {
  return (
    <>
      <Navbar />

      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Home />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/marks" element={<Marks />} />
          <Route path="/study" element={<Study />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
