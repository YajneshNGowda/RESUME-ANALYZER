// ═══════════════════════════════════════════════════════════════════════════
//  AI Resume Analyzer — Frontend JavaScript
// ═══════════════════════════════════════════════════════════════════════════

// ── State ──────────────────────────────────────────────────────────────────
let activeTab = 'upload';
let selectedFile = null;

// ── Tab Switching ──────────────────────────────────────────────────────────
function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', (i === 0 && tab === 'upload') || (i === 1 && tab === 'paste'));
  });
  document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
}

// ── File Handling ──────────────────────────────────────────────────────────
function onDragOver(e) {
  e.preventDefault();
  document.getElementById('dropZone').classList.add('over');
}

function onDragLeave(e) {
  document.getElementById('dropZone').classList.remove('over');
}

function onDrop(e) {
  e.preventDefault();
  document.getElementById('dropZone').classList.remove('over');
  const file = e.dataTransfer.files[0];
  if (file) setFile(file);
}

function onFileSelect(e) {
  const file = e.target.files[0];
  if (file) setFile(file);
}

function setFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf', 'docx', 'txt'].includes(ext)) {
    showError('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showError('File too large. Maximum size is 10 MB.');
    return;
  }
  selectedFile = file;
  const icons = { pdf: '📕', docx: '📘', txt: '📄' };
  document.getElementById('fileIconEl').textContent = icons[ext] || '📄';
  document.getElementById('fileName').textContent = file.name;
  document.getElementById('fileMeta').textContent = `${ext.toUpperCase()} · ${(file.size / 1024).toFixed(1)} KB`;
  document.getElementById('filePreview').classList.add('show');
  hideError();
}

function clearFile() {
  selectedFile = null;
  document.getElementById('fileInput').value = '';
  document.getElementById('filePreview').classList.remove('show');
}

// ── UI Helpers ─────────────────────────────────────────────────────────────
function showError(msg) {
  const box = document.getElementById('errBox');
  box.textContent = '⚠️  ' + msg;
  box.style.display = 'block';
}

function hideError() {
  document.getElementById('errBox').style.display = 'none';
}

function setProgress(pct, stepDone) {
  const circ = 2 * Math.PI * 33;
  const offset = circ - (pct / 100) * circ;
  document.getElementById('ringProg').style.strokeDashoffset = offset;
  document.getElementById('loadPct').textContent = pct + '%';
  for (let i = 1; i <= 5; i++) {
    const el = document.getElementById('step' + i);
    if (i < stepDone) {
      el.classList.add('done');
      el.classList.remove('active');
    } else if (i === stepDone) {
      el.classList.add('active');
      el.classList.remove('done');
    } else {
      el.classList.remove('active', 'done');
    }
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Main Analysis ──────────────────────────────────────────────────────────
async function startAnalysis() {
  hideError();
  const btn = document.getElementById('analyzeBtn');
  btn.disabled = true;
  document.getElementById('results').style.display = 'none';
  document.getElementById('loadingBox').style.display = 'block';
  setProgress(0, 1);

  try {
    const formData = new FormData();

    // Simulate step progress
    setProgress(10, 1);
    await delay(200);

    if (activeTab === 'upload') {
      if (!selectedFile) {
        showError('Please upload a PDF, DOCX, or TXT file first.');
        return;
      }
      formData.append('resume_file', selectedFile);
    } else {
      const text = document.getElementById('pasteText').value.trim();
      if (!text) {
        showError('Please paste your resume text first.');
        return;
      }
      formData.append('resume_text', text);
    }

    setProgress(30, 2);
    await delay(300);

    const response = await fetch('/analyze', {
      method: 'POST',
      body: formData
    });

    setProgress(60, 3);
    await delay(300);

    if (!response.ok) {
      const errData = await response.json();
      showError(errData.error || 'Analysis failed. Please try again.');
      return;
    }

    const data = await response.json();
    setProgress(85, 4);
    await delay(200);

    setProgress(100, 5);
    await delay(400);

    renderResults(data);

  } catch (err) {
    showError('Network error. Make sure the Flask server is running on port 5000.');
    console.error(err);
  } finally {
    document.getElementById('loadingBox').style.display = 'none';
    btn.disabled = false;
  }
}

// ── Render Results ─────────────────────────────────────────────────────────
function renderResults(d) {
  const { candidate, word_count, experience_years, sections, skills, total_skills,
          ats_score, ats_breakdown, strength, strength_color, job_matches,
          recommendations, text_preview } = d;

  // Score ring values
  const R = 62;
  const circ = 2 * Math.PI * R;
  const offset = circ - (ats_score / 100) * circ;
  const ringColor = ats_score >= 75 ? '#34d399' : ats_score >= 55 ? '#4f8ef7' : ats_score >= 35 ? '#fbbf24' : '#f87171';

  const strengthColors = {
    'Strong': { bg: 'rgba(52,211,153,.12)', border: 'rgba(52,211,153,.3)', color: '#34d399' },
    'Good': { bg: 'rgba(79,142,247,.12)', border: 'rgba(79,142,247,.3)', color: '#4f8ef7' },
    'Average': { bg: 'rgba(251,191,36,.12)', border: 'rgba(251,191,36,.3)', color: '#fbbf24' },
    'Needs Work': { bg: 'rgba(248,113,113,.12)', border: 'rgba(248,113,113,.3)', color: '#f87171' }
  };
  const sc = strengthColors[strength] || strengthColors['Good'];

  const strengthMsg = {
    'Strong': 'Your resume is well-structured with strong keywords and good ATS compatibility.',
    'Good': 'Solid resume with room for improvement in keywords and structure.',
    'Average': 'Resume needs more skills, keywords, and complete sections.',
    'Needs Work': 'Resume needs significant improvements to pass ATS filters.'
  }[strength];

  // Skills HTML
  const catColors = { programming: 'tech', web: 'web', data: 'data', ml_ai: 'ml', cloud: 'cloud', tools: 'tech', soft_skills: 'soft' };
  const catLabels = { programming: 'Programming', web: 'Web Dev', data: 'Data & Analytics', ml_ai: 'ML / AI', cloud: 'Cloud & DevOps', tools: 'Tools', soft_skills: 'Soft Skills' };
  const skillsHtml = Object.entries(skills).map(([cat, arr]) => {
    return `<div>
      <div class="skill-cat-name">${catLabels[cat] || cat} (${arr.length})</div>
      <div class="skill-tags">
        ${arr.map(s => `<span class="stag stag-${catColors[cat] || 'tech'}">${s}</span>`).join('')}
      </div>
    </div>`;
  }).join('');

  // Sections HTML
  const secHtml = Object.entries(sections).map(([k, v]) =>
    `<div class="sec-item ${v ? 'found' : 'missing'}">
      <span>${v ? '✅' : '❌'}</span><span>${k}</span>
    </div>`
  ).join('');

  // Job matches HTML
  const jobsHtml = job_matches.length
    ? job_matches.map(j => `
        <div class="job-item">
          <div class="job-top">
            <span class="job-name">${j.role}</span>
            <span class="job-pct">${j.score}%</span>
          </div>
          <div class="pbar"><div class="pbar-fill" data-w="${j.score}"></div></div>
          ${j.missing.length
            ? `<div class="job-miss">Missing skills: ${j.missing.map(s => `<span class="miss-tag">${s}</span>`).join('')}</div>`
            : `<div class="job-ok">✅ Strong match — all core skills present!</div>`}
        </div>`
      ).join('')
    : '<p style="color:var(--text2);font-size:.88rem">No strong role matches found. Add more technical skills to improve matching.</p>';

  // Recommendations HTML
  const recsHtml = recommendations.length
    ? recommendations.map((r, i) => `<div class="rec-item"><div class="rec-num">${i + 1}</div><span>${r}</span></div>`).join('')
    : '<div class="rec-item"><div class="rec-num">🎉</div><span>Excellent resume! No major improvements needed.</span></div>';

  // Breakdown HTML
  const bdHtml = Object.entries(ats_breakdown).map(([k, v]) => {
    const pct = Math.round(v.score / v.max * 100);
    return `<div class="bd-item">
      <span class="bd-lbl">${k}</span>
      <div class="bd-bar"><div class="bd-fill" data-w="${pct}"></div></div>
      <span class="bd-score">${v.score}</span>
      <span class="bd-max">/ ${v.max}</span>
    </div>`;
  }).join('');

  // Text preview
  const preview = (text_preview || '').replace(/\s+/g, ' ').slice(0, 500) + ((text_preview || '').length > 500 ? '…' : '');

  document.getElementById('results').innerHTML = `
    <!-- SCORE HERO -->
    <div class="score-hero">
      <div class="score-ring-big">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle class="sr-track" cx="70" cy="70" r="${R}" transform="rotate(-90 70 70)"/>
          <circle class="sr-fill" cx="70" cy="70" r="${R}"
            stroke="${ringColor}"
            stroke-dasharray="${circ}"
            stroke-dashoffset="${circ}"
            id="srFill"
            transform="rotate(-90 70 70)"/>
        </svg>
        <div class="sr-num">
          <span class="num" style="color:${ringColor}">${ats_score}</span>
          <span class="label">/ 100</span>
        </div>
      </div>
      <div class="score-info">
        <h2>ATS Compatibility Score</h2>
        <p>${strengthMsg}</p>
        <div class="strength-pill" style="background:${sc.bg};border:1px solid ${sc.border};color:${sc.color}">
          <span>●</span> ${strength}
        </div>
      </div>
    </div>

    <!-- STAT ROW -->
    <div class="stat-row">
      <div class="stat-card">
        <div class="stat-ico" style="background:rgba(79,142,247,.1)">📝</div>
        <div class="stat-text">
          <div class="stat-val">${word_count}</div>
          <div class="stat-lbl">Total Words</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-ico" style="background:rgba(167,139,250,.1)">⚡</div>
        <div class="stat-text">
          <div class="stat-val">${total_skills}</div>
          <div class="stat-lbl">Skills Detected</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-ico" style="background:rgba(52,211,153,.1)">📋</div>
        <div class="stat-text">
          <div class="stat-val">${Object.values(sections).filter(Boolean).length}/${Object.keys(sections).length}</div>
          <div class="stat-lbl">Sections Found</div>
        </div>
      </div>
      ${experience_years !== null ? `<div class="stat-card">
        <div class="stat-ico" style="background:rgba(251,191,36,.1)">🏅</div>
        <div class="stat-text">
          <div class="stat-val">${experience_years}+</div>
          <div class="stat-lbl">Years Experience</div>
        </div>
      </div>` : ''}
    </div>

    <!-- CANDIDATE INFO -->
    <div class="fc">
      <div class="fc-title"><span class="fc-icon">👤</span> Candidate Information Detected</div>
      <div class="cand-grid">
        <div class="cand-item"><div class="cand-key">Full Name</div><div class="cand-val">${candidate.name || 'Not detected'}</div></div>
        <div class="cand-item"><div class="cand-key">Email</div><div class="cand-val">${candidate.email || 'Not found'}</div></div>
        <div class="cand-item"><div class="cand-key">Phone</div><div class="cand-val">${candidate.phone || 'Not found'}</div></div>
        ${candidate.linkedin ? `<div class="cand-item"><div class="cand-key">LinkedIn</div><div class="cand-val">${candidate.linkedin}</div></div>` : ''}
        ${candidate.github ? `<div class="cand-item"><div class="cand-key">GitHub</div><div class="cand-val">${candidate.github}</div></div>` : ''}
      </div>
    </div>

    <!-- SECTIONS -->
    <div class="fc">
      <div class="fc-title"><span class="fc-icon">📋</span> Resume Sections Detected</div>
      <div class="sec-grid">${secHtml}</div>
    </div>

    <!-- SKILLS -->
    <div class="fc">
      <div class="fc-title"><span class="fc-icon">⚡</span> Skills Extracted — ${total_skills} total</div>
      ${total_skills > 0
        ? `<div class="skill-cats">${skillsHtml}</div>`
        : `<p style="color:var(--text2);font-size:.88rem">No recognizable skills found. Add a dedicated Skills section with specific technologies.</p>`}
    </div>

    <!-- JOB MATCH + RECS -->
    <div class="two-col">
      <div class="fc" style="margin-bottom:0">
        <div class="fc-title"><span class="fc-icon">🎯</span> Job Role Matches</div>
        ${jobsHtml}
      </div>
      <div class="fc" style="margin-bottom:0">
        <div class="fc-title"><span class="fc-icon">💡</span> Improvement Recommendations</div>
        ${recsHtml}
      </div>
    </div>

    <!-- ATS BREAKDOWN -->
    <div class="fc" style="margin-top:20px">
      <div class="fc-title"><span class="fc-icon">📊</span> ATS Score Breakdown</div>
      ${bdHtml}
    </div>

    <!-- TEXT PREVIEW -->
    ${text_preview ? `<div class="fc">
      <div class="fc-title"><span class="fc-icon">🔍</span> Extracted Text Preview</div>
      <div class="text-preview">${preview}</div>
      <div style="margin-top:10px;font-size:.78rem;color:var(--muted)">
        ${text_preview.length} characters extracted · ${word_count} words · Analysis based on full document
      </div>
    </div>` : ''}
  `;

  document.getElementById('results').style.display = 'block';

  // Animate ring
  setTimeout(() => {
    const ring = document.getElementById('srFill');
    if (ring) ring.style.strokeDashoffset = offset;
  }, 100);

  // Animate bars
  setTimeout(() => {
    document.querySelectorAll('.pbar-fill, .bd-fill').forEach(bar => {
      bar.style.width = (bar.dataset.w || 0) + '%';
    });
  }, 200);

  document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Sample & Reset ─────────────────────────────────────────────────────────
async function loadSample() {
  try {
    const response = await fetch('/sample');
    const data = await response.json();
    switchTab('paste');
    document.getElementById('pasteText').value = data.text;
    hideError();
  } catch (err) {
    showError('Could not load sample resume.');
  }
}

function resetAll() {
  clearFile();
  document.getElementById('pasteText').value = '';
  document.getElementById('results').style.display = 'none';
  hideError();
}
