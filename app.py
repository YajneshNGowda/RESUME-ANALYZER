import os, re
from flask import Flask, request, jsonify, render_template
from werkzeug.utils import secure_filename

try:    import pdfplumber;  PDFPLUMBER = True
except: PDFPLUMBER = False
try:    import PyPDF2;      PYPDF2 = True
except: PYPDF2 = False
try:    import docx;        DOCX = True
except: DOCX = False

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024
app.config['UPLOAD_FOLDER'] = 'uploads'
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
ALLOWED = {'pdf','docx','txt'}

SKILLS_DB = {
    "programming": ["python","java","javascript","typescript","c++","c#","ruby","go","kotlin","swift","php","scala","r","matlab","bash","dart","rust"],
    "web":         ["html","css","react","angular","vue","node.js","django","flask","fastapi","spring","express","next.js","svelte","tailwind","graphql","rest api"],
    "data":        ["sql","mysql","postgresql","mongodb","redis","elasticsearch","pandas","numpy","matplotlib","seaborn","tableau","power bi","spark","kafka","airflow","snowflake","bigquery","excel"],
    "ml_ai":       ["machine learning","deep learning","neural networks","nlp","natural language processing","computer vision","tensorflow","pytorch","keras","scikit-learn","hugging face","transformers","bert","gpt","langchain","llm","xgboost","lightgbm","openai","mlflow","opencv","yolo","generative ai"],
    "cloud":       ["aws","azure","gcp","docker","kubernetes","terraform","ansible","jenkins","ci/cd","github actions","linux","nginx","microservices","serverless","lambda"],
    "tools":       ["git","github","gitlab","jira","agile","scrum","postman","figma","jupyter","colab"],
    "soft_skills": ["communication","leadership","teamwork","problem solving","critical thinking","time management","adaptability","creativity","project management","collaboration","analytical","presentation","mentoring"]
}

JOB_ROLES = {
    "Data Scientist":       {"req":["python","machine learning","sql","pandas","numpy"],"pref":["deep learning","tensorflow","pytorch","tableau","spark","r"]},
    "ML Engineer":          {"req":["python","machine learning","tensorflow","docker","git"],"pref":["kubernetes","aws","pytorch","ci/cd","mlflow"]},
    "AI Research Engineer": {"req":["python","deep learning","nlp","pytorch","tensorflow"],"pref":["transformers","bert","hugging face","langchain","llm"]},
    "Full Stack Developer": {"req":["html","css","javascript","sql","git"],"pref":["react","node.js","python","docker","mongodb","rest api"]},
    "DevOps Engineer":      {"req":["linux","docker","kubernetes","ci/cd","git"],"pref":["aws","terraform","ansible","jenkins","bash"]},
    "Data Analyst":         {"req":["sql","excel","python"],"pref":["tableau","power bi","pandas","matplotlib","r"]},
    "Cloud Engineer":       {"req":["aws","docker","linux","git"],"pref":["kubernetes","terraform","azure","gcp","ansible"]}
}

def extract_text(filepath, filename):
    ext = filename.rsplit('.',1)[-1].lower()
    if ext == 'txt':
        with open(filepath, encoding='utf-8', errors='ignore') as f: return f.read()
    if ext == 'pdf':
        text = ''
        if PDFPLUMBER:
            try:
                with pdfplumber.open(filepath) as pdf:
                    for page in pdf.pages:
                        t = page.extract_text()
                        if t: text += t + '\n'
                if text.strip(): return text.strip()
            except: pass
        if PYPDF2:
            with open(filepath,'rb') as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    t = page.extract_text()
                    if t: text += t + '\n'
            return text.strip()
        raise RuntimeError("No PDF library. Install: pip install pdfplumber PyPDF2")
    if ext == 'docx':
        if not DOCX: raise RuntimeError("Install: pip install python-docx")
        doc = docx.Document(filepath)
        lines = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip(): lines.append(cell.text)
        return '\n'.join(lines)
    raise RuntimeError(f"Unsupported type: .{ext}")

def rx(pattern, text, flags=re.I): return re.search(pattern, text, flags)

def extract_email(t):    m=rx(r'\b[\w._%+\-]+@[\w.\-]+\.[a-z]{2,}\b',t); return m.group() if m else None
def extract_phone(t):    m=rx(r'(\+?\d{1,3}[\s.\-]?)?(\(?\d{2,4}\)?[\s.\-]?)?\d{3,4}[\s.\-]?\d{3,4}',t); return m.group().strip() if m else None
def extract_linkedin(t): m=rx(r'linkedin\.com/in/[\w\-]+',t); return m.group() if m else None
def extract_github(t):   m=rx(r'github\.com/[\w\-]+',t); return m.group() if m else None

def extract_name(t):
    for line in [l.strip() for l in t.split('\n') if l.strip()][:5]:
        if rx(r'[@\d|•\-_=]|http|www|\.com|\.in',line): continue
        words = line.split()
        if 2<=len(words)<=5 and len(line)<55 and re.match(r"^[A-Za-z\s.''\-]+$",line): return line
    return None

def extract_exp(t):
    m = re.findall(r'(\d+)\+?\s*(?:years?|yrs?)(?:\s+of)?\s+(?:professional\s+)?experience',t,re.I)
    if m: return max(int(x) for x in m)
    ranges = re.findall(r'(20\d\d)\s*[-–—]\s*(20\d\d|present|current|now)',t,re.I)
    if ranges:
        total = sum(max(0,(2024 if re.match(r'present|current|now',e,re.I) else int(e))-int(s)) for s,e in ranges)
        return min(total,30)
    return None

def detect_sections(t):
    tl=t.lower()
    return {
        "Contact Info":   bool(rx(r'email|phone|mobile|linkedin|github|portfolio',tl)),
        "Summary":        bool(rx(r'summary|objective|profile|about me',tl)),
        "Education":      bool(rx(r'education|university|college|degree|bachelor|master|b\.tech|phd',tl)),
        "Experience":     bool(rx(r'experience|employment|internship|position',tl)),
        "Skills":         bool(rx(r'skills|technologies|tech stack|tools|competencies',tl)),
        "Projects":       bool(rx(r'projects?|portfolio|built|developed',tl)),
        "Certifications": bool(rx(r'certif|certificate|credential',tl)),
        "Achievements":   bool(rx(r'achievement|award|honor|recognition',tl)),
        "Languages":      bool(rx(r'language.*:.*english|english|hindi|french|german|spanish',tl))
    }

def extract_skills(t):
    tl=t.lower(); found={}
    for cat,lst in SKILLS_DB.items():
        matched=[s for s in lst if re.search(r'(?<![a-z])'+re.escape(s)+r'(?![a-z])',tl,re.I)]
        if matched: found[cat]=matched
    return found

def calc_ats(text, sections, skills, email, phone):
    score=0; bd={}
    ss=round(sum(sections.values())/len(sections)*30); bd["Sections Present"]={"score":ss,"max":30}; score+=ss
    sk=min(25,round(sum(len(v) for v in skills.values())*1.2)); bd["Skill Coverage"]={"score":sk,"max":25}; score+=sk
    wc=len(text.split())
    wcs=15 if 300<=wc<=900 else round(max(0,wc/300*15)) if wc<300 else max(8,round(15-(wc-900)/150))
    bd["Content Length"]={"score":wcs,"max":15}; score+=wcs
    cs=(7 if email else 0)+(5 if phone else 0)+(3 if rx(r'linkedin',text) else 0)
    bd["Contact Information"]={"score":cs,"max":15}; score+=cs
    verbs=["developed","built","implemented","designed","led","managed","improved","created","analyzed","optimized","deployed","collaborated","reduced","automated","launched"]
    vc=min(15,sum(1 for v in verbs if v in text.lower())*2)
    bd["Action Verbs Used"]={"score":round(vc),"max":15}; score+=vc
    return min(100,round(score)),bd

def match_jobs(skills):
    all_sk={s.lower() for v in skills.values() for s in v}
    results=[]
    for role,cfg in JOB_ROLES.items():
        req,pref=cfg["req"],cfg["pref"]
        rm=[s for s in req if s in all_sk]; pm=[s for s in pref if s in all_sk]
        if not rm: continue
        sc=round(len(rm)/len(req)*65+len(pm)/len(pref)*35)
        results.append({"role":role,"score":sc,"matched_required":rm,"matched_preferred":pm,"missing":[s for s in req if s not in all_sk][:4]})
    return sorted(results,key=lambda x:x["score"],reverse=True)[:5]

def get_recs(sections, skills, ats, wc):
    recs=[]
    missing=[k for k,v in sections.items() if not v]
    if len(missing)>2: recs.append(f"Add missing sections: {', '.join(missing)}")
    ts=sum(len(v) for v in skills.values())
    if ts<8:  recs.append("Add more technical skills — aim for 10–20 relevant keywords")
    if "ml_ai" not in skills: recs.append("Include AI/ML skills for modern tech roles")
    if "cloud" not in skills: recs.append("Add cloud skills (AWS, Docker, Kubernetes)")
    if wc<250:  recs.append("Resume too short — expand experience and project descriptions")
    if wc>1100: recs.append("Resume too long — aim for 1–2 pages")
    if "soft_skills" not in skills: recs.append("Mention soft skills: leadership, teamwork, communication")
    if ats<55:  recs.append("Low ATS score — use standard headings and more keywords")
    if not sections.get("Projects"):       recs.append("Add a Projects section with GitHub links")
    if not sections.get("Certifications"): recs.append("Add certifications (AWS, Google, Coursera)")
    if not sections.get("Summary"):        recs.append("Write a 2–3 line professional summary at the top")
    return recs[:7]

@app.route('/')
def index(): return render_template('index.html')

@app.route('/analyze', methods=['POST'])
def analyze():
    text=''; source='TEXT'
    if 'resume_file' in request.files and request.files['resume_file'].filename:
        file=request.files['resume_file']
        ext=file.filename.rsplit('.',1)[-1].lower()
        if ext not in ALLOWED: return jsonify({"error":f"Unsupported file type .{ext}. Use PDF, DOCX, or TXT."}),400
        filename=secure_filename(file.filename)
        filepath=os.path.join(app.config['UPLOAD_FOLDER'],filename)
        file.save(filepath)
        try:   text=extract_text(filepath,filename); source=ext.upper()
        except Exception as e: return jsonify({"error":str(e)}),500
        finally:
            if os.path.exists(filepath): os.remove(filepath)
    elif 'resume_text' in request.form and request.form['resume_text'].strip():
        text=request.form['resume_text'].strip()
    if not text or len(text.strip())<50:
        return jsonify({"error":"Could not extract text. Try a different file or paste text directly."}),400
    wc=len(text.split()); email=extract_email(text); phone=extract_phone(text)
    name=extract_name(text); linkedin=extract_linkedin(text); github=extract_github(text)
    exp=extract_exp(text); sections=detect_sections(text); skills=extract_skills(text)
    ats,bd=calc_ats(text,sections,skills,email,phone)
    jobs=match_jobs(skills); recs=get_recs(sections,skills,ats,wc)
    ts=sum(len(v) for v in skills.values())
    strength=("Strong","green") if ats>=75 else ("Good","blue") if ats>=55 else ("Average","yellow") if ats>=35 else ("Needs Work","red")
    return jsonify({"source":source,"text_preview":text[:600],"candidate":{"name":name,"email":email,"phone":phone,"linkedin":linkedin,"github":github},"word_count":wc,"experience_years":exp,"sections":sections,"skills":skills,"total_skills":ts,"ats_score":ats,"ats_breakdown":bd,"strength":strength[0],"strength_color":strength[1],"job_matches":jobs,"recommendations":recs})

@app.route('/sample')
def sample():
    return jsonify({"text":"Priya Sharma\npriya@email.com | +91 98765 43210 | linkedin.com/in/priya\n\nSUMMARY\nData Scientist with 2 years experience in ML and NLP.\n\nEDUCATION\nB.Tech CS – NIT Trichy (2019–2023) CGPA: 8.6\n\nEXPERIENCE\nData Scientist – Infosys (2023–Present)\n- Built ML models using Python scikit-learn TensorFlow\n- NLP pipelines with BERT Hugging Face\n- Deployed to AWS using Docker Kubernetes\n\nSKILLS\nPython, Machine Learning, Deep Learning, NLP, TensorFlow, PyTorch, SQL, Docker, AWS, Git\n\nCERTIFICATIONS\n- AWS Certified Machine Learning Specialty"})

if __name__=='__main__':
    print(f"PDF: pdfplumber={PDFPLUMBER}, PyPDF2={PYPDF2} | DOCX: {DOCX}")
    print("Open: http://localhost:5000")
    app.run(debug=True,port=5000)
