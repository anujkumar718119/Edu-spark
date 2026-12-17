const view = document.getElementById("view");
const trail = document.getElementById("trail");

let activeClass = null;
let activeSubject = null;
let activeChapter = null;
let savedRevision = JSON.parse(localStorage.getItem("eduspark_rev_v1") || "[]");

function switchTheme() {
  document.body.classList.toggle("dark-theme");
  const btn = document.getElementById("themeBtn");
  btn.textContent = document.body.classList.contains("dark-theme") ? "Light" : "Dark";
}

function renderClasses() {
  activeClass = null;
  activeSubject = null;
  activeChapter = null;
  trail.innerHTML = `Home > Class Select`;

  let out = `<div class="grid-box">`;
  DB.classes.forEach((c) => {
    out += `<div class="box box-btn" onclick="renderSubjects(${c})">Class ${c}</div>`;
  });
  out += `</div>`;
  view.innerHTML = out;
}

function renderSubjects(cls) {
  activeClass = cls;
  activeSubject = null;
  trail.innerHTML = `<span onclick="renderClasses()">Home</span> > Class ${cls}`;

  let out = `<div class="grid-box">`;
  DB.subjects.forEach((s) => {
    out += `<div class="box box-btn" onclick="renderChapters('${s}')">${s}</div>`;
  });
  out += `</div>`;
  view.innerHTML = out;
}

function renderChapters(sub) {
  activeSubject = sub;
  trail.innerHTML = `<span onclick="renderClasses()">Home</span> > <span onclick="renderSubjects(${activeClass})">Class ${activeClass}</span> > ${sub}`;

  const list = (DB.chapters[activeClass] && DB.chapters[activeClass][sub]) || [];
  if (!list.length) {
    view.innerHTML = `<div class="box">Class ${activeClass} - ${sub} ke chapters jald add honge.</div>`;
    return;
  }

  let out = "";
  list.forEach((ch, idx) => {
    out += `<div class="box box-btn" style="text-align:left" onclick="renderChapterDetail(${idx})">${ch.name}</div>`;
  });
  view.innerHTML = out;
}

function renderChapterDetail(idx) {
  const ch = DB.chapters[activeClass][activeSubject][idx];
  activeChapter = ch;

  trail.innerHTML = `<span onclick="renderClasses()">Home</span> > <span onclick="renderSubjects(${activeClass})">Class ${activeClass}</span> > <span onclick="renderChapters('${activeSubject}')">${activeSubject}</span> > ${ch.name}`;

  const alreadySaved = savedRevision.some((x) => x.id === ch.id);

  view.innerHTML = `
    <div class="box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <h3>${ch.name}</h3>
        <button class="btn btn-ghost" onclick="toggleSaved()">${alreadySaved ? "Saved ✓" : "+ Revision"}</button>
      </div>
      <div class="sub-tabs">
        <button class="btn" onclick="openSubTab('notes')">Notes</button>
        <button class="btn" onclick="openSubTab('imp')">Imp. Questions</button>
        <button class="btn" onclick="openSubTab('quiz')">Quiz</button>
      </div>
      <div id="subBody"></div>
    </div>
  `;
  openSubTab("notes");
}

function openSubTab(tab) {
  const subBody = document.getElementById("subBody");
  if (!activeChapter) return;

  if (tab === "notes") {
    subBody.innerHTML = `<p style="line-height:1.65">${activeChapter.notes}</p>`;
  } else if (tab === "imp") {
    let html = `<ol style="padding-left:18px;line-height:1.75">`;
    activeChapter.imp.forEach((q) => {
      html += `<li>${q}</li>`;
    });
    html += `</ol>`;
    subBody.innerHTML = html;
  } else if (tab === "quiz") {
    let html = "";
    activeChapter.quiz.forEach((item, i) => {
      html += `<div style="margin-bottom:14px"><strong>Q${i + 1}: ${item.q}</strong>`;
      item.opts.forEach((op, j) => {
        html += `<button class="opt-btn" onclick="markOption(this, ${j === item.ans})">${op}</button>`;
      });
      html += `</div>`;
    });
    subBody.innerHTML = html;
  }
}

function markOption(el, ok) {
  el.classList.add(ok ? "right" : "wrong");
}

function toggleSaved() {
  if (!activeChapter) return;
  const pos = savedRevision.findIndex((x) => x.id === activeChapter.id);
  if (pos > -1) {
    savedRevision.splice(pos, 1);
  } else {
    savedRevision.push({
      id: activeChapter.id,
      cls: activeClass,
      sub: activeSubject,
      name: activeChapter.name,
      notes: activeChapter.notes
    });
  }
  localStorage.setItem("eduspark_rev_v1", JSON.stringify(savedRevision));
  const idx = DB.chapters[activeClass][activeSubject].findIndex((c) => c.id === activeChapter.id);
  renderChapterDetail(idx);
}

function renderRevision() {
  trail.innerHTML = `<span onclick="renderClasses()">Home</span> > Revision`;
  if (!savedRevision.length) {
    view.innerHTML = `<div class="box">Abhi Revision me koi chapter save nahi hai. Kisi chapter me "+ Revision" dabayein.</div>`;
    return;
  }
  let html = "";
  savedRevision.forEach((item) => {
    html += `
      <div class="box">
        <small style="color:var(--subtext)">Class ${item.cls} • ${item.sub}</small>
        <h4 style="margin:4px 0">${item.name}</h4>
        <p style="font-size:0.92rem;line-height:1.55">${item.notes}</p>
      </div>
    `;
  });
  view.innerHTML = html;
}

renderClasses();
