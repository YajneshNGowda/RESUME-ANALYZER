# AI Resume Analyzer

> **Intelligent Resume Analysis using Natural Language Processing (NLP)**

An AI-powered web application that analyzes resumes using Natural Language Processing techniques to extract skills, calculate ATS compatibility scores, match job roles, and provide personalized improvement recommendations.

---

## Table of Contents

- [Project Overview](#project-overview)
- [AI Tool & Technology](#ai-tool--technology)
- [Features](#features)
- [How It Works](#how-it-works)
- [Installation](#installation)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Project Architecture](#project-architecture)
- [Technical Implementation](#technical-implementation)
- [Limitations](#limitations)
- [Future Enhancements](#future-enhancements)

---

##  Project Overview

### What is AI Resume Analyzer?

AI Resume Analyzer is a web-based application that helps job seekers optimize their resumes for Applicant Tracking Systems (ATS) and improve their chances of getting hired. The system uses Natural Language Processing (NLP) and pattern matching algorithms to:

- **Extract information** from PDF, DOCX, and text resumes
- **Detect skills** across 7 categories (130+ skills)
- **Calculate ATS scores** based on industry standards
- **Match job roles** with compatibility percentages
- **Generate recommendations** for improvement

### Problem Statement

**Challenge:** 75% of resumes are rejected by Applicant Tracking Systems before a human recruiter ever sees them. Job seekers often don't know:
- Which skills are missing from their resume
- How ATS-friendly their formatting is
- Which job roles they best qualify for
- What specific improvements would increase their chances

**Solution:** This AI tool provides instant, actionable feedback by analyzing resume content using NLP techniques, helping candidates optimize their resumes before submission.

---

##  AI Tool & Technology

### Primary AI Technology: Natural Language Processing (NLP)

**What is NLP?**

Natural Language Processing is a branch of Artificial Intelligence that helps computers understand, interpret, and manipulate human language. In this project, NLP is used to:
1. Parse unstructured text from resumes
2. Extract meaningful information (skills, experience, contact details)
3. Identify patterns and keywords
4. Score content against predefined criteria

### Why NLP for Resume Analysis?

| Feature | Why NLP? |
|---------|----------|
| **Handles Unstructured Data** | Resumes come in various formats—NLP can parse free-form text |
| **Keyword Extraction** | Identifies technical skills and soft skills from context |
| **Pattern Recognition** | Detects sections (Education, Experience, Skills) using regex patterns |
| **Language Understanding** | Recognizes synonyms and related terms (e.g., "ML" = "Machine Learning") |
| **Scalability** | Can analyze thousands of resumes in seconds |

### NLP Techniques Used

#### 1. **Text Extraction**
```python
# PDF Parsing with pdfplumber
with pdfplumber.open(filepath) as pdf:
    for page in pdf.pages:
        text += page.extract_text()
```
- **Libraries:** `pdfplumber`, `PyPDF2`, `python-docx`
- **Purpose:** Convert PDF/DOCX files into plain text for analysis

#### 2. **Regular Expressions (Regex)**
```python
# Email extraction using regex pattern
email = re.search(r'\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b', text)
```
- **Purpose:** Extract structured information (email, phone, dates) from unstructured text
- **Patterns Used:**
  - Email: `[username]@[domain].[extension]`
  - Phone: `+1 (555) 123-4567` format variations
  - Experience years: `"3 years of experience"` or `"2020-2023"`

#### 3. **Keyword Matching**
```python
# Skill detection using word boundary matching
pattern = r'(?<![a-z])' + re.escape(skill) + r'(?![a-z])'
if re.search(pattern, text.lower()):
    matched_skills.append(skill)
```
- **Database:** 130+ predefined skills across 7 categories
- **Method:** Word-boundary aware pattern matching
- **Handles:** Variations like "C++", "Node.js", "scikit-learn"

#### 4. **Section Detection**
```python
# Detect resume sections using keyword patterns
sections = {
    'Education': bool(re.search(r'education|university|degree', text, re.I)),
    'Experience': bool(re.search(r'experience|work|employment', text, re.I))
}
```
- **Purpose:** Verify presence of standard resume sections
- **Checks:** 9 key sections (Contact, Summary, Education, etc.)

#### 5. **Scoring Algorithm**
```python
# ATS Score calculation (0-100)
score = section_score(30) + skill_score(25) + length_score(15) + 
        contact_score(15) + action_verb_score(15)
```
- **Components:**
  - Sections Present (30 pts)
  - Skill Coverage (25 pts)
  - Content Length (15 pts)
  - Contact Information (15 pts)
  - Action Verbs Used (15 pts)

#### 6. **Job Matching Engine**
```python
# Match resume skills to job requirements
for role, requirements in JOB_ROLES.items():
    required_match = set(resume_skills) & set(requirements['required'])
    score = (len(required_match) / len(requirements['required'])) * 65
```
- **Algorithm:** Weighted scoring (65% required skills, 35% preferred skills)
- **Output:** Top 5 job role matches with percentages

---

## ✨ Features

### 1. **Multi-Format Support**
- ✅ PDF files (using pdfplumber + PyPDF2 fallback)
- ✅ DOCX files (Microsoft Word documents)
- ✅ TXT files (plain text)
- ✅ Direct text paste

### 2. **Intelligent Information Extraction**
| Data Point | Extraction Method |
|------------|------------------|
| Name | Heuristic-based (first 5 lines analysis) |
| Email | Regex pattern matching |
| Phone | International format regex |
| LinkedIn | URL pattern detection |
| GitHub | URL pattern detection |
| Experience Years | Year range calculation + explicit mentions |

### 3. **Skill Detection (130+ Skills)**
- **Programming:** Python, Java, JavaScript, C++, etc.
- **Web Development:** React, Angular, Node.js, Django, etc.
- **Data & Analytics:** SQL, Pandas, Tableau, Power BI, etc.
- **ML/AI:** TensorFlow, PyTorch, NLP, Computer Vision, etc.
- **Cloud & DevOps:** AWS, Docker, Kubernetes, CI/CD, etc.
- **Tools:** Git, Jira, Postman, Figma, etc.
- **Soft Skills:** Leadership, Communication, Teamwork, etc.

### 4. **ATS Compatibility Score**
- **Range:** 0-100 points
- **Rating System:**
  - 75-100: Strong Profile ✅
  - 55-74: Good Profile 🔵
  - 35-54: Average Profile 🟡
  - 0-34: Needs Improvement 🔴
- **Detailed Breakdown:** Shows score for each component

### 5. **Job Role Matching**
Analyzes against 8 predefined tech roles:
- Data Scientist
- ML Engineer
- AI Research Engineer
- Full Stack Developer
- Backend Developer
- DevOps Engineer
- Data Analyst
- Cloud Engineer

### 6. **Smart Recommendations**
Provides 5-7 actionable tips based on analysis:
- Missing sections to add
- Skills to include
- Formatting improvements
- Content length optimization
- ATS optimization suggestions

---

##  How It Works

### **Step-by-Step Process**

```
User Uploads Resume
       ↓
[Text Extraction Layer]
  - PDF → pdfplumber/PyPDF2
  - DOCX → python-docx
  - TXT → direct read
       ↓
[NLP Processing Pipeline]
  1. Extract contact info (regex)
  2. Detect sections (keyword matching)
  3. Extract skills (pattern matching against DB)
  4. Calculate experience years (date parsing)
       ↓
[Analysis Engine]
  1. Calculate ATS score (5 components)
  2. Match job roles (weighted algorithm)
  3. Generate recommendations (rule-based)
       ↓
[Results Display]
  - Visual dashboard
  - Score breakdown
  - Skill tags
  - Job matches
  - Recommendations
```

### **Backend Workflow (Flask)**

```python
@app.route('/analyze', methods=['POST'])
def analyze():
    # 1. Receive file or text
    file = request.files['resume_file']
    
    # 2. Extract text
    text = extract_text(file.path, file.filename)
    
    # 3. Run NLP analysis
    email = extract_email(text)
    skills = extract_skills(text)
    sections = detect_sections(text)
    
    # 4. Calculate scores
    ats_score, breakdown = calculate_ats(text, sections, skills)
    job_matches = match_jobs(skills)
    
    # 5. Generate recommendations
    recommendations = get_recommendations(sections, skills, ats_score)
    
    # 6. Return JSON response
    return jsonify({...})
```

---

##  Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Step 1: Clone/Download Project
```bash
git clone <repository-url>
cd ai-resume-analyzer
```

### Step 2: Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

**Dependencies:**
```
flask==3.0.3          # Web framework
werkzeug==3.0.3       # WSGI utilities
pdfplumber==0.11.0    # PDF parsing (primary)
PyPDF2==3.0.1         # PDF parsing (fallback)
python-docx==1.1.2    # DOCX parsing
```

### Step 4: Run Application
```bash
python app.py
```

### Step 5: Open in Browser
```
http://localhost:5000
```

---

##  Usage Guide

### **Method 1: Upload File**

1. Click **"Upload File"** tab
2. Drag & drop or click to browse
3. Select PDF, DOCX, or TXT file (max 10 MB)
4. Click **"🔍 Analyze Resume"**
5. Wait 3-5 seconds for analysis
6. View detailed results

### **Method 2: Paste Text**

1. Click **"Paste Text"** tab
2. Copy-paste your resume text
3. Click **"🔍 Analyze Resume"**
4. View results instantly

### **Sample Resume**

Click **"✨ Sample Resume"** to load a pre-filled example and see the tool in action.

---

##  API Documentation

### **POST /analyze**

Analyzes a resume and returns structured results.

**Request:**
```http
POST /analyze
Content-Type: multipart/form-data

resume_file: <PDF/DOCX/TXT file>
OR
resume_text: <plain text string>
```

**Response (JSON):**
```json
{
  "source": "PDF",
  "candidate": {
    "name": "John Doe",
    "email": "john@email.com",
    "phone": "+1 555-123-4567",
    "linkedin": "linkedin.com/in/johndoe",
    "github": "github.com/johndoe"
  },
  "word_count": 432,
  "experience_years": 3,
  "sections": {
    "Contact Info": true,
    "Summary": true,
    "Education": true,
    "Experience": true,
    "Skills": true,
    "Projects": true,
    "Certifications": true
  },
  "skills": {
    "programming": ["python", "java", "javascript"],
    "ml_ai": ["tensorflow", "pytorch", "nlp"],
    "cloud": ["aws", "docker", "kubernetes"]
  },
  "total_skills": 18,
  "ats_score": 78,
  "ats_breakdown": {
    "Sections Present": {"score": 27, "max": 30},
    "Skill Coverage": {"score": 22, "max": 25},
    "Content Length": {"score": 15, "max": 15},
    "Contact Information": {"score": 15, "max": 15},
    "Action Verbs Used": {"score": 14, "max": 15}
  },
  "strength": "Good",
  "strength_color": "blue",
  "job_matches": [
    {
      "role": "Data Scientist",
      "score": 85,
      "matched_required": ["python", "machine learning", "sql"],
      "matched_preferred": ["tensorflow", "pytorch"],
      "missing": ["tableau"]
    }
  ],
  "recommendations": [
    "Add a Projects section with GitHub links",
    "Include more soft skills: leadership, communication",
    "Add certifications (AWS, Google, Coursera)"
  ]
}
```

### **GET /sample**

Returns a sample resume text for testing.

**Response:**
```json
{
  "text": "John Doe\njohn@email.com | +1 555-123-4567\n\nEDUCATION..."
}
```

---

##  Project Architecture

### **Technology Stack**

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend** | Flask (Python) | Web server & API |
| **NLP Engine** | Regex, Pattern Matching | Text analysis |
| **File Parsing** | pdfplumber, PyPDF2, python-docx | Document processing |
| **Frontend** | HTML5, CSS3, JavaScript | User interface |
| **Styling** | Custom CSS (Grid, Flexbox) | Modern UI design |

### **File Structure**

```
ai-resume-analyzer/
├── app.py                    # Flask backend (main logic)
├── requirements.txt          # Python dependencies
├── templates/
│   └── index.html           # HTML template
├── static/
│   ├── css/
│   │   └── style.css        # Styles
│   └── js/
│       └── script.js        # Frontend logic
└── uploads/                 # Temporary file storage (auto-created)
```

### **Data Flow Diagram**

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │ HTTP POST
       ↓
┌─────────────────────┐
│  Flask Server       │
│  (app.py)           │
└──────┬──────────────┘
       │
       ├──→ extract_text()      → PDF/DOCX/TXT parsing
       ├──→ extract_email()     → Regex extraction
       ├──→ extract_skills()    → Pattern matching (130+ skills)
       ├──→ detect_sections()   → Keyword detection
       ├──→ calculate_ats()     → Scoring algorithm
       ├──→ match_jobs()        → Job role matching
       └──→ get_recs()          → Recommendation engine
       │
       ↓
┌─────────────────────┐
│  JSON Response      │
└──────┬──────────────┘
       │
       ↓
┌─────────────────────┐
│  Frontend (JS)      │
│  Renders Results    │
└─────────────────────┘
```

---

##  Technical Implementation

### **1. Text Extraction Module**

**Challenge:** Extract clean text from various file formats.

**Solution:**
```python
def extract_text(filepath, filename):
    ext = filename.rsplit('.', 1)[-1].lower()
    
    if ext == 'pdf':
        # Primary: pdfplumber (handles tables, columns)
        with pdfplumber.open(filepath) as pdf:
            for page in pdf.pages:
                text += page.extract_text()
        
        # Fallback: PyPDF2 if pdfplumber fails
        if not text:
            with open(filepath, 'rb') as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    text += page.extract_text()
    
    elif ext == 'docx':
        doc = docx.Document(filepath)
        text = '\n'.join([p.text for p in doc.paragraphs])
    
    return text
```

### **2. Skill Extraction Engine**

**Challenge:** Match skills while avoiding false positives.

**Solution:** Word-boundary aware regex
```python
def extract_skills(text):
    text_lower = text.lower()
    found = {}
    
    for category, skill_list in SKILLS_DB.items():
        matched = []
        for skill in skill_list:
            # Word boundaries prevent false matches
            # E.g., "c++" won't match "mc++" or "c++builder"
            pattern = r'(?<![a-z])' + re.escape(skill) + r'(?![a-z])'
            if re.search(pattern, text_lower, re.I):
                matched.append(skill)
        
        if matched:
            found[category] = matched
    
    return found
```

**Skill Database Structure:**
```python
SKILLS_DB = {
    "programming": ["python", "java", "c++", ...],
    "ml_ai": ["tensorflow", "pytorch", "nlp", ...],
    "cloud": ["aws", "docker", "kubernetes", ...],
    ...
}
```

### **3. ATS Scoring Formula**

**Formula:**
```
ATS Score = Sections(30) + Skills(25) + Length(15) + Contact(15) + Verbs(15)
```

**Implementation:**
```python
def calculate_ats(text, sections, skills, email, phone):
    score = 0
    
    # 1. Section completeness (30 points)
    section_score = (sections_found / total_sections) * 30
    
    # 2. Skill density (25 points)
    skill_count = sum(len(v) for v in skills.values())
    skill_score = min(25, skill_count * 1.2)
    
    # 3. Word count (15 points)
    word_count = len(text.split())
    if 300 <= word_count <= 900:
        length_score = 15
    else:
        length_score = calculate_penalty(word_count)
    
    # 4. Contact info (15 points)
    contact_score = 0
    if email: contact_score += 7
    if phone: contact_score += 5
    if 'linkedin' in text: contact_score += 3
    
    # 5. Action verbs (15 points)
    action_verbs = ["developed", "built", "led", ...]
    verb_count = sum(1 for v in action_verbs if v in text.lower())
    verb_score = min(15, verb_count * 2)
    
    return min(100, score)
```

### **4. Job Matching Algorithm**

**Algorithm:** Weighted scoring with required vs preferred skills

```python
def match_jobs(skills):
    all_skills = set(skill for v in skills.values() for skill in v)
    matches = []
    
    for role, config in JOB_ROLES.items():
        required = config['required']
        preferred = config['preferred']
        
        # Required skills: 65% weight
        req_matched = [s for s in required if s in all_skills]
        req_score = (len(req_matched) / len(required)) * 65
        
        # Preferred skills: 35% weight
        pref_matched = [s for s in preferred if s in all_skills]
        pref_score = (len(pref_matched) / len(preferred)) * 35
        
        total_score = req_score + pref_score
        
        if req_matched:  # Only include if some required skills match
            matches.append({
                'role': role,
                'score': round(total_score),
                'missing': [s for s in required if s not in all_skills]
            })
    
    return sorted(matches, key=lambda x: x['score'], reverse=True)[:5]
```

**Job Role Database:**
```python
JOB_ROLES = {
    "Data Scientist": {
        "required": ["python", "machine learning", "sql", "pandas"],
        "preferred": ["deep learning", "tensorflow", "pytorch", "tableau"]
    },
    "ML Engineer": {
        "required": ["python", "tensorflow", "docker", "git"],
        "preferred": ["kubernetes", "aws", "mlflow"]
    },
    ...
}
```

### **5. Recommendation Engine**

**Rule-Based System:**
```python
def get_recommendations(sections, skills, ats_score, word_count):
    recs = []
    
    # Missing sections
    missing = [k for k, v in sections.items() if not v]
    if len(missing) > 2:
        recs.append(f"Add missing sections: {', '.join(missing)}")
    
    # Low skill count
    total_skills = sum(len(v) for v in skills.values())
    if total_skills < 8:
        recs.append("Add 10-20 technical skills from job descriptions")
    
    # Category-specific
    if 'ml_ai' not in skills:
        recs.append("Include AI/ML skills for tech roles")
    
    # Word count issues
    if word_count < 250:
        recs.append("Resume too short—add details to experience")
    
    # ATS optimization
    if ats_score < 55:
        recs.append("Use standard section headings and more keywords")
    
    return recs[:7]  # Return top 7
```

---

##  Limitations

### **Technical Limitations**

1. **Language Support**
   - Only English resumes supported
   - No multilingual NLP capabilities

2. **File Format Issues**
   - Complex PDF layouts (multi-column, tables) may have extraction errors
   - Scanned PDFs (images) are not supported (no OCR)
   - Password-protected files cannot be processed

3. **Skill Detection**
   - Limited to predefined skill database (130+ skills)
   - Cannot detect niche or emerging technologies not in database
   - Context-insensitive (can't distinguish "Python experience" vs "Python certification")

4. **Name Detection**
   - Heuristic-based, not ML-powered
   - May fail on unusual formatting or non-Western names

5. **No Learning**
   - Rule-based system (not a trained ML model)
   - Does not improve from user feedback
   - Cannot adapt to new industries/skills automatically

### **Scope Limitations**

- No database storage (stateless)
- No user accounts or history tracking
- No integration with job boards
- No resume editing capabilities
- No cover letter analysis

---



##  References & Resources

### **Learning Resources**

1. **Natural Language Processing**
   - [NLTK Book](https://www.nltk.org/book/) — Free NLP with Python
   - [spaCy Documentation](https://spacy.io/) — Industrial-strength NLP
   - [Regex Tutorial](https://regexone.com/) — Learn pattern matching

2. **Flask Development**
   - [Flask Official Docs](https://flask.palletsprojects.com/)
   - [Flask Mega-Tutorial](https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world)

3. **PDF Processing**
   - [pdfplumber Docs](https://github.com/jsvine/pdfplumber)
   - [PyPDF2 Guide](https://pypdf2.readthedocs.io/)

4. **ATS Systems**
   - [How ATS Works](https://www.jobscan.co/applicant-tracking-systems)
   - [ATS Optimization Guide](https://www.indeed.com/career-advice/resumes-cover-letters/ats-resume)

### **Academic Papers**

- Kumari, S., et al. (2022). "Resume Parser with Natural Language Processing"
- Chen, T., et al. (2021). "Automated Resume Screening Using NLP and ML"

---



---



##  Author

**AI/ML Intern Project**  
Built as part of a 14-day research-based internship program.

For questions or feedback, please open an issue on GitHub.

---

## 🙏 Acknowledgments

- Flask framework for backend development
- pdfplumber for reliable PDF parsing
- Open-source NLP community
- Sample resume datasets for testing

---

**Last Updated:** February 2026  
**Version:** 1.0.0
