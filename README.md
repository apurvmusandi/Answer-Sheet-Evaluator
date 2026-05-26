# Answer Sheet Evaluator using AI

A full-stack web application designed to automate and streamline the process of grading exam answer sheets. By leveraging Optical Character Recognition (OCR) and Google Gemini Generative AI, the system extracts text from handwritten or printed student answer sheets (in PDF or image format), evaluates the response against a teacher's standard answer key, awards marks dynamically based on defined marking criteria (Easy, Medium, or Strict), and generates actionable feedback suggestions for students.

---

## Technical Architecture

The application is structured as a decoupled client-server architecture:

1. **Frontend (Client)**: A modern React application styled with Material-UI (MUI) and Tailwind CSS, featuring smooth page transitions and responsive layouts powered by Framer Motion.
2. **Backend (Server)**: A Flask web service in Python that manages document ingestion, PyMuPDF-based image extraction, EasyOCR text conversion, semantic text similarity comparison, and integration with the Google Gemini Generative AI API.

---

## Core Features

### 1. Interactive Dashboard
* Displays high-level analytics of evaluations, including total processed papers, student grade counts, and average exam scores.
* Smooth, high-performance UI components with modern gradients and responsive grid alignments.

### 2. Instructor Administration (Standard Answer Keys)
* Interface for educators to input, manage, and delete standard answers for exam questions.
* Enables setting individual marks for each question.
* Saves standard answer keys to local data stores (`standard_answers.json`) for persistence.

### 3. Answer Sheet Upload & OCR Processing
* Drag-and-drop file uploader accepting multi-page PDFs and images.
* Integrated PyMuPDF (fitz) parser that rasterizes PDF pages into high-fidelity image formats.
* EasyOCR deep learning engine parses pixel data to extract written responses.

### 4. Hybrid AI Evaluation System
* **Fast-Path Comparison**: Calculates character and word similarity ratios between standard answers and OCR outputs using standard sequence matching. When similarity matches or exceeds 65%, full marks are awarded instantly, saving computational resources and API limits.
* **Cognitive-Path Evaluation**: If the response is complex or falls below the 65% literal matching threshold, the system passes the question context, the student's answer, and the standard answer to the Google Gemini (`gemini-2.5-flash`) model.
* **Variable Marking Patterns**: Teachers can specify the evaluation stringency:
  * **Easy**: More lenient evaluation focusing on semantic understanding and keyword presence.
  * **Medium**: Balanced grading evaluating both core concepts and structure.
  * **Strict**: Precise grading requiring exact concepts, formal terminology, and high factual accuracy.
* **Structured Output**: The Gemini model returns standard JSON mapping marks obtained and constructive feedback.

### 5. Mark Validation and Human-in-the-Loop Override
* An editable tabular interface presents the evaluation results page-by-page.
* Instructors can manually review the AI's grading, view OCR-extracted text side-by-side with standard answers, override marks, and append remarks.
* Once finalized, evaluated records are saved securely (`evaluated_answers.json`).

---

## Technology Stack

### Frontend
* **Core Library**: React.js (v19)
* **Routing**: React Router DOM (v7)
* **Styling**: Material-UI (MUI v7), Tailwind CSS (v4)
* **Animations**: Framer Motion (v12)
* **Icons**: Lucide React, MUI Material Icons
* **HTTP Client**: Axios

### Backend
* **Web Framework**: Flask
* **Cross-Origin Requests**: Flask-CORS
* **OCR Ingest**: EasyOCR
* **PDF Utility**: PyMuPDF (fitz)
* **Image Processing**: Pillow (PIL), NumPy
* **AI Model Client**: Google Generative AI (Gemini SDK)
* **Data Storage**: Local JSON-based serialization (easily upgradeable to relational databases such as PostgreSQL or SQLite)

---

## Project Structure

```
├── backend/
│   ├── app.py                     # Main Flask application (APIs, OCR pipeline, Gemini scoring)
│   ├── standard_answers.json      # Persisted teacher answer key
│   ├── evaluated_answers.json     # Saved evaluations and feedback records
│   ├── uploads/                   # Temporary directory for processed files
│   └── venv/                      # Python virtual environment (ignored in git)
├── frontend/
│   ├── public/                    # Static assets
│   ├── src/
│   │   ├── components/            # Reusable UI elements (Header, Sidebar, Dashboard)
│   │   ├── pages/                 # Routing pages (UploadPage, TeacherInput)
│   │   ├── App.js                 # App routing and core layout
│   │   ├── index.js               # React entry point
│   │   └── api.js                 # Axios API configuration
│   ├── package.json               # Node packages and build scripts
│   └── README.md                  # Create React App default documentation
├── test_gemini.py                 # Standalone script to verify Gemini API connectivity
├── .gitignore                     # Root git configuration to exclude build artifacts and secrets
└── README.md                      # Main project documentation (this file)
```

---

## Installation and Setup

### Prerequisites
* Python 3.9 or higher
* Node.js v16 or higher (npm v8+)
* Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/Answer-Sheet-Evaluator.git
cd Answer-Sheet-Evaluator
```

### 2. Backend Setup

Initialize a Python virtual environment and install the required machine learning and system dependencies:

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows Command Prompt:
venv\Scripts\activate
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install required packages
pip install flask flask-cors easyocr PyMuPDF pillow numpy google-generativeai
```

> Note: EasyOCR automatically downloads necessary deep learning weights on its first invocation. This might take a few minutes depending on your internet speed.

#### Configure Environment Variables
You must set your Gemini API Key as an environment variable. Do not hardcode the key in files to avoid exposure on public version control repositories.

**On Windows (CMD):**
```cmd
set GEMINI_API_KEY=your_actual_gemini_api_key
```

**On Windows (PowerShell):**
```powershell
$env:GEMINI_API_KEY="your_actual_gemini_api_key"
```

**On macOS/Linux:**
```bash
export GEMINI_API_KEY="your_actual_gemini_api_key"
```

#### Run the Flask Server
```bash
python app.py
```
The server will start running at `http://localhost:5000`.

---

### 3. Frontend Setup

Install the required node modules and start the development server:

```bash
# Open a new terminal in the project root
cd frontend

# Install node dependencies
npm install

# Start development server
npm start
```
The React development server will start at `http://localhost:3000` (or another available port) and open in your default browser.

---

## Detailed Evaluation Logic

The core logic resides in `backend/app.py` under the `/evaluate-answers` endpoint:

1. **OCR Extraction**: The uploaded document (PDF or image) is parsed. PyMuPDF renders PDF pages as images, and EasyOCR reads all text.
2. **Text Segmentation**: The raw text is parsed into individual responses based on question index identifiers (such as Q1, Q2, etc.).
3. **Similarity Assessment**:
   ```python
   # Evaluates textual literal match
   similarity_percentage = SequenceMatcher(None, student_answer.lower(), standard_answer.lower()).ratio() * 100
   ```
4. **Conditional AI Prompting**:
   * If `similarity_percentage` is >= 65%, full marks are awarded instantly with a standard feedback statement.
   * If it is < 65%, a prompt is sent to `gemini-2.5-flash` providing the question context, the standard answer, the marking strictness pattern, and the student's answer.
   * The model responds with a structured, strict schema:
     ```json
     {
       "evaluated_marks": <number>,
       "short_suggestion": "<one-line-feedback>"
     }
     ```
5. **JSON Sanitization**: Regular expressions parse the generative text response, enforce numerical constraints (preventing marks from exceeding maximum allocated marks or falling below zero), and construct the payload.

---

## Security Guidelines

* **Do Not Commit Keys**: The root `.gitignore` is configured to exclude `gen-lang-client-*.json`, `.env`, and local credential stores. Always utilize environment variables for backend API connections.
* **File Upload Limits**: Ensure uploads are cleaned periodically or restricted to valid document mime types.
* **Virtual Environments**: Always keep project dependencies scoped within their local directories (`venv/`, `node_modules/`) and out of version control.
