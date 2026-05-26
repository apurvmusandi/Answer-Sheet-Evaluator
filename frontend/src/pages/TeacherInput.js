import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";

export default function TeacherInput() {
  const [questionNo, setQuestionNo] = useState("");
  const [questionText, setQuestionText] = useState(""); // Added question text state
  const [answer, setAnswer] = useState("");
  const [marks, setMarks] = useState("");
  const [questions, setQuestions] = useState([]);
  const [savedAnswers, setSavedAnswers] = useState([]);

  // Fetch saved standards on component load
  useEffect(() => {
    fetchSavedAnswers();
  }, []);

  const fetchSavedAnswers = async () => {
    try {
      const res = await fetch("http://localhost:5000/get-standards");
      const data = await res.json();
      setSavedAnswers(data.answers || []);
    } catch (err) {
      console.error("Error fetching saved answers:", err);
    }
  };

  // Add question to local state
  const handleAddQuestion = () => {
    if (!questionNo || !questionText || !answer || !marks) {
      alert("Please fill all fields ❌");
      return;
    }
    const newQ = {
      q_no: questionNo,
      question: questionText, // Added question field
      answer,
      marks,
    };
    setQuestions([...questions, newQ]);
    setQuestionNo("");
    setQuestionText("");
    setAnswer("");
    setMarks("");
  };

  // Submit to backend
  const handleSubmit = async () => {
    try {
      const response = await fetch("http://localhost:5000/set-standard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      alert(data.message || "Standards saved successfully ✅");
      setQuestions([]);
      fetchSavedAnswers(); // refresh saved answers
    } catch (error) {
      console.error("Error while saving:", error);
      alert("Failed to save standards ❌. Check console for details.");
    }
  };

  // Delete a saved answer
  const handleDelete = async (q_no) => {
    try {
      const res = await fetch(`http://localhost:5000/delete-standard/${q_no}`, {
        method: "DELETE",
      });
      const data = await res.json();
      alert(data.message);
      fetchSavedAnswers(); // refresh list
    } catch (err) {
      console.error("Error deleting answer:", err);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        px: 4,
        py: 6,
        bgcolor: "linear-gradient(135deg, #d9a7c7 0%, #fffcdc 100%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <Card sx={{ maxWidth: 800, width: "100%", p: 4, borderRadius: 4 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold", color: "#333" }}>
          📘 Teacher Input – Standard Answers
        </Typography>

        {/* Input Fields */}
        <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
          <TextField
            label="Question No."
            type="number"
            value={questionNo}
            onChange={(e) => setQuestionNo(e.target.value)}
            sx={{ flex: 1 }}
          />
          <TextField
            label="Question Text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            sx={{ flex: 2 }}
          />
          <TextField
            label="Marks"
            type="number"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            sx={{ width: "150px" }}
          />
        </Box>
        <TextField
          label="Standard Answer"
          multiline
          rows={3}
          fullWidth
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />

        <Button
          variant="contained"
          sx={{
            mt: 2,
            background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
            "&:hover": { background: "linear-gradient(90deg, #4f46e5, #7c3aed)" },
          }}
          onClick={handleAddQuestion}
        >
          ➕ Add Question
        </Button>

        {/* Preview Table */}
        {questions.length > 0 && (
          <CardContent sx={{ mt: 4 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
              Preview – Standard Answers
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Q. No</TableCell>
                  <TableCell>Question</TableCell>
                  <TableCell>Answer</TableCell>
                  <TableCell>Marks</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {questions.map((q, i) => (
                  <TableRow key={i}>
                    <TableCell>{q.q_no}</TableCell>
                    <TableCell>{q.question}</TableCell>
                    <TableCell>{q.answer}</TableCell>
                    <TableCell>{q.marks}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        )}

        {/* Submit Button */}
        {questions.length > 0 && (
          <Button
            fullWidth
            variant="contained"
            sx={{
              mt: 3,
              py: 1.5,
              fontWeight: "bold",
              background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
              "&:hover": { background: "linear-gradient(90deg, #db2777, #7c3aed)" },
            }}
            onClick={handleSubmit}
          >
            🚀 Save Standard Answers
          </Button>
        )}

        {/* Saved Answers Table */}
        {savedAnswers.length > 0 && (
          <CardContent sx={{ mt: 5 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
              Saved Standard Answers
            </Typography>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Q. No</TableCell>
                  <TableCell>Question</TableCell>
                  <TableCell>Answer</TableCell>
                  <TableCell>Marks</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {savedAnswers.map((q, i) => (
                  <TableRow key={i}>
                    <TableCell>{q.q_no}</TableCell>
                    <TableCell>{q.question}</TableCell>
                    <TableCell>{q.answer}</TableCell>
                    <TableCell>{q.marks}</TableCell>
                    <TableCell>
                      <Button color="error" onClick={() => handleDelete(q.q_no)}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        )}
      </Card>
    </Box>
  );
}
