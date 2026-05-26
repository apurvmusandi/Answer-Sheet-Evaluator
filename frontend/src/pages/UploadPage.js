import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload, File, X } from "lucide-react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Paper,
  LinearProgress,
} from "@mui/material";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [pattern, setPattern] = useState("easy");
  const [evaluatedAnswers, setEvaluatedAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const buttonRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const uploadedFile = e.dataTransfer.files[0];
    if (uploadedFile) setFile(uploadedFile);
  };

  const handleFileSelect = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) setFile(uploadedFile);
  };

  const removeFile = () => setFile(null);

  useEffect(() => {
    if (file && buttonRef.current) {
      buttonRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [file]);

  const startEvaluation = async () => {
    if (!file) return;
    setLoading(true);
    setProgress(0);
    setEvaluatedAnswers([]);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("pattern", pattern);

      const res = await fetch("http://localhost:5000/evaluate-answers", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to evaluate answers");

      const data = await res.json();
      const answers = data.evaluatedAnswers || [];
      const totalQuestions = answers.length;

      // Animate progress per question
      for (let i = 0; i < totalQuestions; i++) {
        setEvaluatedAnswers((prev) => [...prev, answers[i]]);
        setProgress(Math.round(((i + 1) / totalQuestions) * 100));
        await new Promise((r) => setTimeout(r, 300)); // smooth animation
      }

      alert("Evaluation complete ✅");
    } catch (err) {
      console.error("Error evaluating answers:", err);
      alert("Failed to evaluate. Check console.");
    } finally {
      setLoading(false);
    }
  };

  const handleMarksChange = (index, value) => {
    const updated = [...evaluatedAnswers];
    const numericValue = parseInt(value, 10);
    updated[index].evaluated_marks = isNaN(numericValue)
      ? updated[index].marks
      : Math.min(Math.max(numericValue, 0), updated[index].marks);
    setEvaluatedAnswers(updated);
  };

  const saveEvaluatedAnswers = async () => {
    try {
      const res = await fetch("http://localhost:5000/save-evaluated", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: evaluatedAnswers }),
      });
      const data = await res.json();
      alert(data.message || "Evaluated answers saved ✅");
    } catch (err) {
      console.error("Error saving evaluated answers:", err);
      alert("Failed to save. Check console.");
    }
  };

  const totalMarksObtained = evaluatedAnswers.reduce(
    (sum, a) => sum + (a.evaluated_marks || 0),
    0
  );
  const totalMarksPossible = evaluatedAnswers.reduce(
    (sum, a) => sum + (a.marks || 0),
    0
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        px: 3,
        py: 6,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        background: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        style={{ width: "100%", maxWidth: 1000 }}
      >
        {/* Upload Card */}
        <Card
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          sx={{
            p: 5,
            borderRadius: 4,
            textAlign: "center",
            boxShadow: dragActive
              ? "0px 0px 25px rgba(99, 102, 241, 0.5)"
              : "0px 6px 20px rgba(0,0,0,0.1)",
            border: dragActive ? "2px dashed #6366f1" : "2px dashed rgba(0,0,0,0.1)",
            transition: "0.3s",
            background: "rgba(255, 255, 255, 0.8)",
            backdropFilter: "blur(12px)",
          }}
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            style={{
              display: "inline-block",
              padding: 16,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #8ec5fc, #e0c3fc)",
              boxShadow: "0px 6px 15px rgba(0,0,0,0.15)",
            }}
          >
            <Upload size={40} color="#4f46e5" />
          </motion.div>

          <Typography variant="h4" sx={{ fontWeight: "bold", mt: 3, color: "#333" }}>
            Upload Your Answer Sheet
          </Typography>
          <Typography sx={{ mt: 2, color: "text.secondary", fontSize: "1.1rem" }}>
            Drag & drop your file here or click below to browse. <br />
            Supports <strong>PDFs & Images</strong>.
          </Typography>

          <Box mt={4}>
            <input
              type="file"
              accept="image/*,application/pdf"
              id="upload-input"
              style={{ display: "none" }}
              onChange={handleFileSelect}
            />
            <label htmlFor="upload-input">
              <Button
                component="span"
                variant="contained"
                sx={{
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: "none",
                  fontWeight: "600",
                  fontSize: "1rem",
                  background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                  "&:hover": { background: "linear-gradient(90deg, #4f46e5, #7c3aed)" },
                }}
              >
                📂 Choose File
              </Button>
            </label>
          </Box>

          {file && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ marginTop: 24 }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  bgcolor: "linear-gradient(135deg, #f3f4f6, #fff)",
                  borderRadius: 3,
                  boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
                  p: 2,
                }}
              >
                <Box display="flex" alignItems="center" gap={2}>
                  <File color="#4f46e5" size={28} />
                  <Typography sx={{ fontWeight: 500, color: "#333", maxWidth: "250px" }} noWrap>
                    {file.name}
                  </Typography>
                </Box>
                <IconButton onClick={removeFile} color="error">
                  <X size={24} />
                </IconButton>
              </CardContent>
            </motion.div>
          )}

          {/* Pattern Selection */}
          {file && (
            <Box mt={3} sx={{ textAlign: "left" }}>
              <FormControl fullWidth>
                <InputLabel id="pattern-select-label">Checking Pattern</InputLabel>
                <Select
                  labelId="pattern-select-label"
                  value={pattern}
                  label="Checking Pattern"
                  onChange={(e) => setPattern(e.target.value)}
                >
                  <MenuItem value="easy">Easy</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="strict">Strict</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}

          {/* Start Evaluation */}
          {file && (
            <motion.div
              ref={buttonRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Button
                fullWidth
                variant="contained"
                sx={{
                  mt: 4,
                  py: 1.5,
                  fontSize: "1.1rem",
                  fontWeight: "bold",
                  borderRadius: 3,
                  background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
                  "&:hover": { background: "linear-gradient(90deg, #db2777, #7c3aed)" },
                }}
                onClick={startEvaluation}
                disabled={loading}
              >
                {loading ? "Evaluating..." : "🚀 Start Evaluation"}
              </Button>

              {loading && (
                <Box mt={2}>
                  <LinearProgress variant="determinate" value={progress} />
                  <Typography variant="body2" sx={{ mt: 0.5, textAlign: "center" }}>
                    Evaluation Progress: {progress}%
                  </Typography>
                </Box>
              )}
            </motion.div>
          )}
        </Card>

        {/* Evaluated Answers */}
        {evaluatedAnswers.length > 0 && (
          <Box mt={5}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
              Evaluated Answers
            </Typography>

            {/* Total Marks */}
            <Box mb={2}>
              <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                Total Marks: {totalMarksObtained} / {totalMarksPossible}
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Box>

            {/* Table */}
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Q. No</TableCell>
                    <TableCell>Teacher Answer</TableCell>
                    <TableCell>OCR Text</TableCell>
                    <TableCell>Short Suggestion</TableCell>
                    <TableCell>Marks Awarded</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {evaluatedAnswers.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>{item.q_no}</TableCell>
                      <TableCell>{item.teacher_answer}</TableCell>
                      <TableCell>{item.ocr_text}</TableCell>
                      <TableCell>{item.short_suggestion}</TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={item.evaluated_marks}
                          onChange={(e) => handleMarksChange(index, e.target.value)}
                          inputProps={{ min: 0, max: item.marks }}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Button
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                py: 1.5,
                fontWeight: "bold",
                background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                "&:hover": { background: "linear-gradient(90deg, #4f46e5, #7c3aed)" },
              }}
              onClick={saveEvaluatedAnswers}
            >
              💾 Save Evaluated Answers
            </Button>
          </Box>
        )}
      </motion.div>
    </Box>
  );
}
