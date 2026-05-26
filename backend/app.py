import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import easyocr
from werkzeug.utils import secure_filename
import fitz  # PyMuPDF
from PIL import Image
# import google.generativeai as genai  # <-- CORRECTED IMPORT
import google.generativeai as genai  # Gemini client
import re
from difflib import SequenceMatcher

app = Flask(__name__)
CORS(app)

DATA_FILE = "standard_answers.json"
EVALUATED_FILE = "evaluated_answers.json"
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# ---------------- Helper functions ---------------- #
def load_answers():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r") as f:
            return json.load(f)
    return []

def save_answers(answers):
    with open(DATA_FILE, "w") as f:
        json.dump(answers, f, indent=4)

def load_evaluated():
    if os.path.exists(EVALUATED_FILE):
        with open(EVALUATED_FILE, "r") as f:
            return json.load(f)
    return []

def save_evaluated(evaluated):
    with open(EVALUATED_FILE, "w") as f:
        json.dump(evaluated, f, indent=4)

def similarity(a, b):
    return SequenceMatcher(None, a, b).ratio() * 100

def extract_images(file_path):
    images = []
    if file_path.lower().endswith(".pdf"):
        doc = fitz.open(file_path)
        for page in doc:
            pix = page.get_pixmap()
            img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            images.append(np.array(img))
    else:
        images.append(np.array(Image.open(file_path)))
    return images

def ocr_from_images(images):
    reader = easyocr.Reader(['en'])
    ocr_pages = []
    for img in images:
        result = reader.readtext(img)
        page_text = " ".join([text for _, text, _ in result])
        page_text = " ".join(page_text.split())
        ocr_pages.append(page_text)
    return "\n".join(ocr_pages)

def split_ocr_per_question(ocr_text, questions):
    # Split OCR text by Q1, Q2, ... patterns if available
    ocr_per_q = []
    split_pattern = r"(Q\d+[:.\s])"
    splits = re.split(split_pattern, ocr_text, flags=re.IGNORECASE)
    # Combine split pairs
    combined = [splits[i] + (splits[i + 1] if i + 1 < len(splits) else "") for i in range(0, len(splits), 2)]
    for i, q in enumerate(questions):
        if i < len(combined):
            ocr_per_q.append(combined[i].strip())
        else:
            ocr_per_q.append("")  # Empty if OCR missing
    return ocr_per_q

# ---------------- Teacher Standard Endpoints ---------------- #
@app.route('/set-standard', methods=['POST'])
def set_standard():
    data = request.get_json()
    new_questions = data.get("questions", [])
    if not new_questions:
        return jsonify({"message": "No questions received ❌"}), 400
    answers = load_answers()
    answers.extend(new_questions)
    save_answers(answers)
    return jsonify({"message": "Standards saved successfully ✅", "answers": answers})

@app.route('/get-standards', methods=['GET'])
def get_standards():
    answers = load_answers()
    return jsonify({"answers": answers})

@app.route('/delete-standard/<q_no>', methods=['DELETE'])
def delete_standard(q_no):
    answers = load_answers()
    new_answers = [a for a in answers if str(a.get("q_no")) != str(q_no)]
    if len(new_answers) == len(answers):
        return jsonify({"message": f"No answer found for Q.No {q_no} ❌"}), 404
    save_answers(new_answers)
    return jsonify({"message": f"Answer for Q.No {q_no} deleted ✅", "answers": new_answers})

# ---------------- Upload & OCR Endpoint ---------------- #
@app.route('/upload-sheet', methods=['POST'])
def upload_sheet():
    file = request.files.get("file")
    if not file:
        return jsonify({"message": "No file uploaded"}), 400
    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    images = extract_images(filepath)
    ocr_text_full = ocr_from_images(images)

    return jsonify({"ocr_answers": ocr_text_full})

# ---------------- Evaluate Answers Endpoint ---------------- #
@app.route('/evaluate-answers', methods=['POST'])
def evaluate_answers():
    pattern = request.form.get("pattern", "medium")
    teacher_answers = load_answers()
    file = request.files.get("file")
    if not file:
        return jsonify({"message": "No file uploaded"}), 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    images = extract_images(filepath)
    ocr_text_full = ocr_from_images(images)
    ocr_text_per_q = split_ocr_per_question(ocr_text_full, teacher_answers)

    # ---
    # 🛑 CORRECTED API CONFIGURATION
    # I have removed your leaked key for safety.
    #
    # Run this in your terminal BEFORE starting the app:
    # set GEMINI_API_KEY=YOUR_NEW_API_KEY_GOES_HERE
    # ---
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("ERROR: GEMINI_API_KEY environment variable not set.")
        # Do not expose this detailed error to the client
        return jsonify({"message": "API key not configured by server."}), 500
    
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-2.5-flash")
    except Exception as e:
        print(f"Error configuring Gemini: {e}")
        return jsonify({"message": "Failed to configure AI service."}), 500


    evaluated_answers = []
    total_marks_obtained = 0
    total_marks_possible = 0

    for i, q in enumerate(teacher_answers):
        q_no = q.get("q_no", i + 1)
        question_text = q.get("question", f"Question {q_no}")
        standard_answer = q.get("answer", "")
        max_marks = int(q.get("marks", 0))
        total_marks_possible += max_marks

        student_answer = ocr_text_per_q[i] if i < len(ocr_text_per_q) else ""

        sim_percent = similarity(student_answer.lower(), standard_answer.lower())
        if sim_percent >= 65:
            eval_marks = max_marks
            short_suggestion = "Good answer"
        else:
            prompt = f"""
You are an expert exam evaluator. Evaluate strictly.
Question: {question_text}
Standard Answer: {standard_answer}
Student's Answer (OCR text): {student_answer}
Marking pattern: {pattern}

Instructions:
1. Use similarity percentage to give marks. If similarity >= 65%, give full marks ({max_marks}), else partial/0.
2. Never award more than maximum marks.
3. Provide a short one-line suggestion.
4. Respond only in JSON.

Output format:
{{"evaluated_marks": number, "short_suggestion": "one-line suggestion"}}
"""
            try:
                # ---
                # 🛑 CORRECTED MODEL CALL
                # We now use the 'model' object created above
                # ---
                response = model.generate_content(prompt)
                
                text = response.text.strip()
                match = re.search(r"\{.*\}", text, re.DOTALL)
                if match:
                    eval_data = json.loads(match.group())
                    eval_marks = min(int(eval_data.get("evaluated_marks", 0)), max_marks)
                    short_suggestion = eval_data.get("short_suggestion", "No suggestion")
                else:
                    eval_marks = 0
                    short_suggestion = "Gemini returned invalid JSON"
            except Exception as e:
                print(f"Error during Gemini API call: {e}")
                eval_marks = 0
                short_suggestion = "Evaluation failed. Review manually."

        total_marks_obtained += eval_marks

        evaluated_answers.append({
            "q_no": q_no,
            "teacher_answer": standard_answer,
            "ocr_text": student_answer,
            "short_suggestion": short_suggestion,
            "evaluated_marks": eval_marks,
            "marks": max_marks
        })

    return jsonify({
        "evaluatedAnswers": evaluated_answers,
        "total_marks_obtained": total_marks_obtained,
        "total_marks_possible": total_marks_possible
    })

# ---------------- Save Evaluated Answers ---------------- #
@app.route('/save-evaluated', methods=['POST'])
def save_evaluated_endpoint():
    data = request.get_json()
    answers = data.get("answers", [])
    if not answers:
        return jsonify({"message": "No answers to save ❌"}), 400
    save_evaluated(answers)
    return jsonify({"message": "Evaluated answers saved successfully ✅", "answers": answers})

# ---------------- Run App ---------------- #
if __name__ == "__main__":
    app.run(debug=True, port=5000)
