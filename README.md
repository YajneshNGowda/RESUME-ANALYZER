# AI Resume Analyzer

A web application that analyzes resumes using NLP to extract skills, calculate ATS scores, and provide improvement recommendations.

## Features

-  Upload PDF, DOCX, or TXT files
-  Extract skills across 7 categories (130+ skills)
-  Calculate ATS compatibility score (0-100)
-  Match against 8 tech job roles
-  Get personalized recommendations

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Run Application

```bash
python app.py
```

### 3. Open Browser

```
http://localhost:5000
```

## Folder Structure

```
ai-resume-analyzer/
├── app.py                  # Flask backend
├── requirements.txt        # Dependencies
├── templates/
│   └── index.html         # Frontend template
└── static/
    ├── css/
    │   └── style.css      # Styles
    └── js/
        └── script.js      # JavaScript
```

## How It Works

1. **Upload Resume** → PDF, DOCX, or paste text
2. **Extract Text** → Parse file content
3. **Analyze with NLP** → Detect skills, sections, experience
4. **Calculate Scores** → ATS score + job matches
5. **Show Results** → Visual dashboard with recommendations

## Technologies Used

- **Backend:** Flask (Python)
- **NLP:** Regex, Pattern Matching
- **PDF Parsing:** pdfplumber, PyPDF2
- **DOCX Parsing:** python-docx
- **Frontend:** HTML, CSS, JavaScript

## Requirements

- Python 3.8+
- Flask 3.0.3
- pdfplumber 0.11.0
- PyPDF2 3.0.1
- python-docx 1.1.2

## Usage

### Upload File
1. Click "Upload File" tab
2. Select PDF/DOCX/TXT (max 10 MB)
3. Click "Analyze Resume"

### Paste Text
1. Click "Paste Text" tab
2. Copy-paste resume content
3. Click "Analyze Resume"

## What You Get

- **ATS Score** (0-100) with detailed breakdown
- **Skills Detected** in 7 categories
- **Job Role Matches** with compatibility %
- **Section Checklist** (Education, Experience, etc.)
- **Recommendations** for improvement

## Example Output

```json
{
  "ats_score": 78,
  "skills": {
    "programming": ["python", "javascript"],
    "ml_ai": ["tensorflow", "pytorch"]
  },
  "job_matches": [
    {"role": "Data Scientist", "score": 85}
  ],
  "recommendations": [
    "Add a Projects section",
    "Include more soft skills"
  ]
}
```

## License

MIT License
