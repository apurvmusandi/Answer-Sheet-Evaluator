import React from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { Box, Toolbar } from "@mui/material";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import UploadPage from "./pages/UploadPage";
import TeacherInput from "./pages/TeacherInput";


function App() {
  return (
    <Router>
      <Box sx={{ display: "flex" }}>
        <Header />
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
          <Toolbar /> {/* To push content below header */}
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/teacher-input" element={<TeacherInput />} />
          </Routes>
        </Box>
      </Box>
    </Router>
  );
}

export default App;
