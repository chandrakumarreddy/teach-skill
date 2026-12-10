const COURSES = window.__COURSES__ || [];
let view = {name:"library"};
let selFmt = "course";
let selLvl = "intermediate";
// Sidebar accordion: the set of expanded module ids is persisted per course so it is
// retained across navigation, deep links, and reloads (see getExpanded/setExpanded).
let revealAnswer = false; // review mode: is the current card's answer shown
let pendingSel = null;    // notes: the text currently selected in a lesson

const IC = {
  chevL:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chevR:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  arrow:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  check:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  book:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  map:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M9 4v13"/><path d="M15 7v13"/></svg>',
  quiz:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  spark:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0z"/></svg>',
  grad:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
  upload:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
  doc:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5"/></svg>',
  copy:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
  bolt:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>',
  chat:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>',
  star:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  compass:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  list:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>',
  wrench:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  play:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M6 4l14 8-14 8z"/></svg>',
  pause:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  refresh:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>',
  brain:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></svg>',
  award:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
  note:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5z"/><path d="M15 3v6h6"/></svg>',
  chart:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="3" y1="3" y2="21"/><line x1="3" x2="21" y1="21" y2="21"/><rect x="7" y="11" width="3" height="7"/><rect x="12" y="7" width="3" height="11"/><rect x="17" y="13" width="3" height="5"/></svg>',
};

/* ---------- storage ---------- */
const UPLOAD_KEY = "course-library:uploads";
function getUploads(){ try{ return JSON.parse(localStorage.getItem(UPLOAD_KEY)||"{}"); }catch{ return {}; } }
function saveUploads(o){ localStorage.setItem(UPLOAD_KEY, JSON.stringify(o)); }
function allCourses(){
  const up = getUploads();
  const out = COURSES.slice();
  const have = new Set(out.map(c => c.slug));
  Object.values(up).forEach(c => { if(!have.has(c.slug)){ const x = Object.assign({}, c); x._uploaded = true; out.push(x); } });
  return out;
}
function getDone(slug){ try{ return new Set(JSON.parse(localStorage.getItem("course-progress:"+slug)||"[]")); }catch{ return new Set(); } }
function setDone(slug,set){ try{ localStorage.setItem("course-progress:"+slug, JSON.stringify([...set])); }catch{} }
// Sidebar accordion state, persisted per course.
function getExpanded(slug){ try{ return new Set(JSON.parse(localStorage.getItem("course-accordion:"+slug)||"[]")); }catch{ return new Set(); } }
function setExpanded(slug,set){ try{ localStorage.setItem("course-accordion:"+slug, JSON.stringify([...set])); }catch{} }
function expandModule(slug,mid){ const s=getExpanded(slug); s.add(mid); setExpanded(slug,s); return s; }
function toggleExpanded(slug,mid){ const s=getExpanded(slug); s.has(mid)?s.delete(mid):s.add(mid); setExpanded(slug,s); return s; }
// On first entry to a course, seed the accordion so module 1 is open rather than all collapsed.
function seedExpanded(slug){ const c=allCourses().find(x=>x.slug===slug); if(c && c.modules.length && !localStorage.getItem("course-accordion:"+slug)) setExpanded(slug, new Set([c.modules[0].id])); }

/* ---------- helpers ---------- */
function esc(s){ const d=document.createElement("div"); d.textContent = s==null?"":s; return d.innerHTML; }
function cur(){ return allCourses().find(c => c.slug===view.slug); }
function totalLessons(c){ return c.modules.reduce((n,m) => n+m.lessons.length, 0); }
function pct(c){ const t=totalLessons(c); return t ? Math.round(getDone(c.slug).size/t*100) : 0; }
function moduleDone(c,m){ const d=getDone(c.slug); return m.lessons.length>0 && m.lessons.every(l => d.has(l.id)); }
function findModule(c,id){ return c.modules.find(m => m.id===id); }
function findLesson(c,mid,lid){ const m=findModule(c,mid); return m && m.lessons.find(l => l.id===lid); }
function seqFor(c){ const s=[]; c.modules.forEach(m => { m.lessons.forEach(l => s.push({type:"lesson",mid:m.id,lid:l.id})); s.push({type:"quiz",mid:m.id}); }); return s; }
function seqIndex(){ const s=seqFor(cur());
  if(view.name==="lesson") return s.findIndex(x => x.type==="lesson" && x.lid===view.lid);
  if(view.name==="quiz")   return s.findIndex(x => x.type==="quiz"   && x.mid===view.mid);
  return -1; }
function scrollTop(){ window.scrollTo({top:0,behavior:"smooth"}); }

/* ---------- navigation ---------- */
function openLibrary(){ view={name:"library"}; render(); scrollTop(); }
function openGenerate(){ view={name:"generate"}; render(); scrollTop(); }
function openCourse(slug){ view={name:"outline", slug}; seedExpanded(slug); render(); scrollTop(); }
function openOutline(scrollMid){ view={name:"outline", slug:view.slug}; render();
  if(scrollMid){ const el=document.getElementById("blk-"+scrollMid); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); } else scrollTop(); }
function openMap(){ view={name:"map", slug:view.slug}; render(); scrollTop(); }
function openProjects(){ view={name:"projects", slug:view.slug}; render(); scrollTop(); }
function openProject(pid){ view={name:"project", slug:view.slug, pid}; render(); scrollTop(); }
function openReview(){ revealAnswer=false; view={name:"review", slug:view.slug}; render(); scrollTop(); }
function openCertificate(){ view={name:"certificate", slug:view.slug}; render(); scrollTop(); }
function openNotes(){ view={name:"notes", slug:view.slug}; render(); scrollTop(); }
function openGlossary(){ view={name:"glossary", slug:view.slug}; render(); scrollTop(); }
function openDashboard(){ view={name:"dashboard"}; render(); scrollTop(); }
function openLesson(mid,lid){ expandModule(view.slug,mid); view={name:"lesson", slug:view.slug, mid, lid}; render(); scrollTop(); }
function openQuiz(mid){ expandModule(view.slug,mid); view={name:"quiz", slug:view.slug, mid}; render(); scrollTop(); }
function openSeqItem(s){ s.type==="lesson" ? openLesson(s.mid,s.lid) : openQuiz(s.mid); }
function goNext(){ const s=seqFor(cur()), i=seqIndex(); if(i>=0 && i<s.length-1) openSeqItem(s[i+1]); }
function goPrev(){ const s=seqFor(cur()), i=seqIndex(); if(i>0) openSeqItem(s[i-1]); }
function toggleDone(lid){ const s=getDone(view.slug); s.has(lid)?s.delete(lid):s.add(lid); setDone(view.slug,s); render(); }
function toggleModule(mid){ const s=toggleExpanded(view.slug, mid); render();
  if(s.has(mid) && view.name==="outline"){ const el=document.getElementById("blk-"+mid); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); } }
function openModuleFromMap(mid){ expandModule(view.slug, mid); openOutline(mid); }

/* ---------- routing (hash-based, deep-linkable, back/forward aware) ---------- */
let _routingInternal = false;
function hashForView(v){
  if(!v || v.name==="library") return "#/";
  if(v.name==="generate") return "#/generate";
  if(v.name==="dashboard") return "#/dashboard";
  const base = "#/course/"+encodeURIComponent(v.slug||"");
  switch(v.name){
    case "outline":     return base;
    case "map":         return base+"/map";
    case "projects":    return base+"/projects";
    case "project":     return base+"/project/"+encodeURIComponent(v.pid||"");
    case "review":      return base+"/review";
    case "certificate": return base+"/certificate";
    case "notes":       return base+"/notes";
    case "glossary":    return base+"/glossary";
    case "lesson":      return base+"/lesson/"+encodeURIComponent(v.mid||"")+"/"+encodeURIComponent(v.lid||"");
    case "quiz":        return base+"/quiz/"+encodeURIComponent(v.mid||"");
    default:            return base;
  }
}
function viewFromHash(){
  const raw=(location.hash||"").replace(/^#\/?/,"");
  const seg=raw.split("/").filter(Boolean).map(decodeURIComponent);
  if(!seg.length) return {name:"library"};
  if(seg[0]==="generate") return {name:"generate"};
  if(seg[0]==="dashboard") return {name:"dashboard"};
  if(seg[0]==="course" && seg[1]){
    const slug=seg[1];
    if(!allCourses().some(c => c.slug===slug)) return {name:"library"};   // unknown slug → home
    const sub=seg[2];
    if(!sub) return {name:"outline", slug};
    if(sub==="map"||sub==="projects"||sub==="review"||sub==="certificate"||sub==="notes"||sub==="glossary") return {name:sub, slug};
    if(sub==="project" && seg[3]) return {name:"project", slug, pid:seg[3]};
    if(sub==="lesson" && seg[3] && seg[4]) return {name:"lesson", slug, mid:seg[3], lid:seg[4]};
    if(sub==="quiz" && seg[3]) return {name:"quiz", slug, mid:seg[3]};
    return {name:"outline", slug};
  }
  return {name:"library"};
}
// Write the current view into the URL (only when it actually changes, to avoid loops).
function syncHash(){
  const want=hashForView(view);
  const have=location.hash || "#/";
  if(have===want || (have==="" && want==="#/")) return;
  _routingInternal=true;
  location.hash=want;
}
// Restore view from the URL (browser back/forward, deep link, manual edit).
function applyHash(){
  if(_routingInternal){ _routingInternal=false; return; }   // this change came from syncHash
  const v=viewFromHash();
  view=v;
  if(v.name==="lesson"||v.name==="quiz") expandModule(v.slug, v.mid);
  else if(v.name==="outline") seedExpanded(v.slug);
  if(v.name==="review") revealAnswer=false;
  render(); scrollTop();
}
window.addEventListener("hashchange", applyHash);

/* ---------- upload / generate ---------- */
function pickFile(){ const i=document.getElementById("fileInput"); if(i) i.click(); }
function validCourse(c){ return c && typeof c==="object" && c.slug && c.title && Array.isArray(c.modules) && c._bodies; }
function onUploadFiles(files){
  if(!files || !files.length) return;
  const up = getUploads();
  const have = new Set(COURSES.map(c => c.slug));
  let added=0; const errs=[];
  const read = f => new Promise(res => {
    const fr=new FileReader();
    fr.onload=()=>{ try{ const c=JSON.parse(fr.result);
        if(!validCourse(c)) errs.push(f.name+": not a course bundle");
        else if(have.has(c.slug)||up[c.slug]) errs.push(f.name+': "'+c.slug+'" is already in the library');
        else { up[c.slug]=c; have.add(c.slug); added++; }
      }catch{ errs.push(f.name+": invalid JSON"); } res(); };
    fr.onerror=()=>{ errs.push(f.name+": could not read file"); res(); };
    fr.readAsText(f);
  });
  Promise.all([...files].map(read)).then(()=>{
    if(added){ try{ saveUploads(up); }catch{ toast("Storage is full — remove a course and try again."); return; } }
    render();
    if(added) toast(added+" course"+(added>1?"s":"")+" added"+(errs.length?" · "+errs.length+" skipped":""));
    else if(errs.length) toast(errs[0]);
  });
}
function removeCourse(slug){
  const up=getUploads(); if(up[slug]){ delete up[slug]; saveUploads(up); }
  render(); toast("Course removed from library");
}
function setLvl(l,el){ selLvl=l; document.querySelectorAll(".lvl").forEach(b=>b.classList.remove("active")); el.classList.add("active"); }
function doGenerate(){
  const t=(document.getElementById("gtopic").value||"").trim();
  if(!t){ toast("Enter a topic first"); const i=document.getElementById("gtopic"); if(i) i.focus(); return; }
  const prompt = 'Use the course-builder skill to create a course on "'+t+'". '+
    'Include interactive stepped diagrams where they aid understanding, and at least 5 '+
    'end-to-end, interview-ready projects, each with a definition-of-done checklist.';
  document.getElementById("genOut").innerHTML =
    '<div class="gen-out"><div class="gen-out-h">'+IC.spark+' Generate this with your AI coding agent</div>'+
    '<p class="gen-out-p">This viewer runs offline, so generation happens in your AI coding agent using the '+
    'course-builder skill. Copy the prompt below and paste it into your agent:</p>'+
    '<div class="gen-pre" id="genPrompt">'+esc(prompt)+'</div>'+
    '<button class="btn btn-dark" onclick="copyText(document.getElementById(\'genPrompt\').textContent,this)">'+IC.copy+' Copy prompt</button>'+
    '<p class="gen-out-next">When it finishes, run <code>uv run course-builder build courses/</code> and reload this page — the new course will appear in My Learning.</p>'+
    '<p class="gen-out-next">Already have a course file? <a href="#" onclick="openLibrary();return false;">Go to My Learning</a> and upload it.</p></div>';
}
function copyText(text, btn){
  const ok=()=>{ if(btn){ const o=btn.innerHTML; btn.innerHTML=IC.check+" Copied"; setTimeout(()=>btn.innerHTML=o,1400); } };
  const fb=()=>{ const ta=document.createElement("textarea"); ta.value=text; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); ok(); }catch{ toast("Press Ctrl/Cmd+C to copy"); } document.body.removeChild(ta); };
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok).catch(fb); else fb();
}
let toastTimer;
function toast(msg){ let t=document.getElementById("toast"); if(!t){ t=document.createElement("div"); t.id="toast"; t.className="toast"; document.body.appendChild(t); }
  t.textContent=msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2600); }

/* ---------- view: library ---------- */
// --- Global app shell: full-width top header + collapsible sidebar (matches mockup) ---
var IC_SEARCH='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';
var IC_BELL='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
var IC_PANEL='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>';
function sidebarCollapsed(){ try{ return localStorage.getItem("cb-sidebar")==="1"; }catch{ return false; } }
function toggleSidebar(){ try{ localStorage.setItem("cb-sidebar", sidebarCollapsed()?"0":"1"); }catch{} render(); }
function shellOpen(active){
  const link=(label,on,key)=>'<button class="sn-link'+(active===key?" active":"")+'" onclick="'+on+'">'+label+'</button>';
  return '<div class="app"><header class="snav">'+
    '<button class="sn-brand" onclick="openLibrary()" aria-label="My Learning"><span class="brand-mark">'+IC.grad+'</span></button>'+
    link("My Learning","openLibrary()","library")+link("Create","openGenerate()","generate")+link("Dashboard","openDashboard()","dashboard")+
    '</header><div class="appbody">';
}
// Real "Your progress" card — derived from actual completion + logged activity
// streak (currentStreak). No fabricated data; the streak chip only shows when real.
function progressCardHTML(){
  const cs=allCourses(); let done=0, total=0, started=0;
  cs.forEach(function(c){ const dn=getDone(c.slug).size, t=totalLessons(c); done+=dn; total+=t; if(dn>0) started++; });
  if(!total) return "";
  const p=Math.round(done/total*100), streak=currentStreak();
  return '<div class="prog-card"><div class="prog-card-top"><span>Your progress</span>'+
    (streak>0?'<span class="prog-streak">'+streak+' day'+(streak===1?"":"s")+' &#128293;</span>':"")+'</div>'+
    '<div class="prog-card-bar"><div style="width:'+p+'%"></div></div>'+
    '<div class="prog-card-meta">'+done+' of '+total+' lessons · '+started+' course'+(started===1?"":"s")+' started</div></div>';
}
// A language/topic monogram tile for course cards (the Go/JS/Py squares in the mockup).
function langTile(c){
  var h=((c.slug||"")+" "+(c.title||"")+" "+(c.topic||"")).toLowerCase();
  var map=[
    [/\bgolang\b|\bgo\b/,{label:"Go",bg:"#E0F2F1",fg:"#00838F"}],
    [/type ?script|\bts\b/,{label:"TS",bg:"#DBEAFE",fg:"#1D4ED8"}],
    [/java ?script|\bjs\b/,{label:"JS",bg:"#FEF3C7",fg:"#B45309"}],
    [/python|\bpy\b/,{label:"Py",bg:"#E0E7FF",fg:"#4F46E5"}],
    [/\brust\b/,{label:"Rs",bg:"#FBE7DD",fg:"#B4400F"}],
    [/\breact\b/,{label:"Re",bg:"#E0F2FE",fg:"#0369A1"}]
  ];
  for(var i=0;i<map.length;i++) if(map[i][0].test(h)) return map[i][1];
  var w=(c.title||"?").replace(/[^A-Za-z ]/g,"").trim().split(/\s+/);
  return {label:((w[0]?w[0][0]:"?")+(w[1]?w[1][0]:"")).toUpperCase(),bg:"var(--accent-bg)",fg:"var(--accent-d)"};
}
function hashHue(t){ var h=0; for(var i=0;i<t.length;i++) h=(h*31+t.charCodeAt(i))>>>0; return h%360; }
function nextUp(c){
  const d=getDone(c.slug);
  for(let i=0;i<c.modules.length;i++){ const m=c.modules[i]; for(const l of m.lessons) if(!d.has(l.id)) return {m:m,l:l,i:i}; }
  return null;
}
function resumeCourse(slug){
  const c=allCourses().find(function(x){ return x.slug===slug; }); if(!c) return;
  const n=nextUp(c); openCourse(slug); if(n) openLesson(n.m.id,n.l.id);
}
function featuredHTML(c){
  const n=nextUp(c), p=pct(c), tot=totalLessons(c), dn=getDone(c.slug), started=dn.size>0;
  const R=24, C=2*Math.PI*R;
  const rows=c.modules.slice(0,6).map(function(m,i){
    const md=m.lessons.filter(function(l){ return dn.has(l.id); }).length, full=md===m.lessons.length, cur=n&&n.m===m;
    return '<li class="ft-mod'+(full?" done":cur?" cur":"")+'"><span class="ft-dot">'+(full?IC.check:(i+1))+'</span>'+
      '<span class="ft-mod-t">'+esc(m.title)+'</span><span class="ft-mod-n">'+md+'/'+m.lessons.length+'</span></li>';
  }).join("");
  const more=c.modules.length>6 ? '<p class="ft-more">+'+(c.modules.length-6)+' more modules</p>' : "";
  const mins=n.l.estimatedMinutes ? ' · '+n.l.estimatedMinutes+' min' : "";
  return '<section class="ft" onclick="resumeCourse(\''+c.slug+'\')">'+
    '<div class="ft-l"><span class="ft-tag"><i></i>'+(started?"Continue learning":"Start here")+'</span>'+
    '<h2 class="ft-title">'+esc(c.title)+'</h2>'+
    '<p class="ft-sub">'+esc(c.subtitle||"")+'</p>'+
    '<div class="ft-next"><div class="ft-next-txt"><span class="ft-next-k">Up next · Module '+(n.i+1)+mins+'</span>'+
    '<span class="ft-next-t">'+esc(n.l.title)+'</span></div>'+
    '<button class="ft-go" type="button">'+(started?"Resume":"Start")+' '+IC.arrow+'</button></div></div>'+
    '<div class="ft-r"><div class="ft-r-head"><svg class="ft-ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="'+R+'"/>'+
    '<circle class="ft-ring-v" cx="30" cy="30" r="'+R+'" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-p/100)).toFixed(1)+'"/>'+
    '<text x="30" y="34.5" text-anchor="middle">'+p+'%</text></svg>'+
    '<div><div class="ft-r-t">Your path</div><div class="ft-r-s">'+dn.size+' of '+tot+' lessons done</div></div></div>'+
    '<ol class="ft-mods">'+rows+'</ol>'+more+'</div></section>';
}
function cardHTML(c){
  const tot=totalLessons(c); const p=pct(c);
  const x = c._uploaded ? '<button class="card-x" title="Remove from library" onclick="event.stopPropagation();removeCourse(\''+c.slug+'\')">&times;</button>' : "";
  const st = p>=100 ? "done" : p>0 ? "progress" : "new";
  const hay=((c.title||"")+" "+(c.subtitle||"")+" "+(c.topic||"")+" "+(c.difficulty||"")).toLowerCase().replace(/[<>"]/g,"");
  const nm=c.modules.length;
  return '<div class="kc" data-status="'+st+'" data-search="'+hay+'" style="--h:'+hashHue(c.slug||c.title||"")+'" onclick="openCourse(\''+c.slug+'\')">'+x+
    '<div class="kc-cover"><span class="kc-mono">'+esc(langTile(c).label)+'</span>'+
    (c.difficulty?'<span class="kc-level">'+esc(c.difficulty.charAt(0).toUpperCase()+c.difficulty.slice(1))+'</span>':"")+'</div>'+
    '<div class="kc-body"><h3 class="kc-title">'+esc(c.title)+'</h3>'+
    '<p class="kc-sub">'+esc(c.subtitle||"")+'</p>'+
    '<div class="kc-foot"><span>'+nm+' module'+(nm===1?"":"s")+' · '+tot+' lessons</span>'+
    '<span class="kc-st kc-st-'+st+'">'+(p>=100?"Completed":p>0?p+"%":"Not started")+'</span></div>'+
    '<div class="kc-bar"><span style="width:'+p+'%"></span></div></div></div>';
}
var catQ="", catTab="all";
function filterCatalog(q){ catQ=(q||"").trim().toLowerCase(); applyCatalog(); }
function setCatTab(t){
  catTab=t;
  document.querySelectorAll(".home-tab").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-tab")===t); });
  applyCatalog();
}
function applyCatalog(){
  var any=false;
  document.querySelectorAll(".catalog .kc").forEach(function(e){
    var show=(!catQ || (e.getAttribute("data-search")||"").indexOf(catQ)>=0) && (catTab==="all" || e.getAttribute("data-status")===catTab);
    e.style.display = show ? "" : "none"; if(show) any=true;
  });
  var none=document.getElementById("catNone");
  if(none) none.style.display = any ? "none" : "";
}
function libraryHTML(){
  const courses=allCourses();
  const cards=courses.map(cardHTML).join("");
  const empty='<div class="empty">'+IC.book+'<h3>No courses yet</h3>'+
    '<p>Generate one with your AI coding agent using the course-builder skill, or upload a course file you already have.</p>'+
    '<div class="empty-actions"><button class="btn btn-dark" onclick="openGenerate()">'+IC.spark+' Generate course</button>'+
    '<button class="btn" onclick="pickFile()">'+IC.upload+' Upload course</button></div></div>';
  catQ=""; catTab="all";
  let done=0, total=0; const cnt={all:courses.length,progress:0,new:0,done:0};
  courses.forEach(function(c){ const p=pct(c); done+=getDone(c.slug).size; total+=totalLessons(c); cnt[p>=100?"done":p>0?"progress":"new"]++; });
  const tab=(k,l)=>'<button class="home-tab'+(k==="all"?" active":"")+'" data-tab="'+k+'" onclick="setCatTab(\''+k+'\')">'+l+'<i>'+cnt[k]+'</i></button>';
  const now=new Date(), hr=now.getHours(), streak=currentStreak();
  const hello=hr<12?"Good morning":hr<18?"Good afternoon":"Good evening";
  const nc=courses.length+' course'+(courses.length===1?"":"s");
  const sub=!courses.length ? "Your shelf is empty. Build your first course below." :
    done ? '<b>'+done+'</b> of <b>'+total+'</b> lessons done across '+nc+(streak>0?' · <b>'+streak+'-day</b> streak':"") :
    '<b>'+total+'</b> lessons across '+nc+', ready when you are.';
  const feat=courses.find(function(c){ const p=pct(c); return p>0&&p<100&&nextUp(c); })||courses.find(function(c){ return pct(c)===0&&nextUp(c); });
  const add='<div class="kc-new" onclick="openGenerate()"><span class="kc-new-plus">+</span><b>Create a course</b>'+
    '<span>Give your AI agent a topic or source files and it builds the course.</span>'+
    '<button type="button" class="kc-new-up" onclick="event.stopPropagation();pickFile()">'+IC.upload+' or upload a course file</button></div>';
  return shellOpen("library")+'<main><div class="page home" id="dropzone">'+
    '<div class="home-top"><div><p class="home-date">'+now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"})+'</p>'+
    '<h1 class="home-h">'+hello+'</h1><p class="home-sub">'+sub+'</p></div>'+
    '<div class="home-actions"><button class="btn" onclick="pickFile()">'+IC.upload+' Upload</button>'+
    '<button class="btn btn-dark" onclick="openGenerate()">'+IC.spark+' New course</button></div></div>'+
    '<input type="file" id="fileInput" accept=".json,application/json" multiple style="display:none" onchange="onUploadFiles(this.files)">'+
    (courses.length ? (feat?featuredHTML(feat):"")+
      '<div class="lib-head"><h2 class="lib-h">Library</h2>'+
      '<div class="home-tabs">'+tab("all","All")+tab("progress","In progress")+tab("new","Not started")+tab("done","Completed")+'</div>'+
      '<label class="home-search">'+IC_SEARCH+'<input type="text" placeholder="Search courses" oninput="filterCatalog(this.value)"></label></div>'+
      '<div class="catalog">'+cards+add+'</div><p id="catNone" class="cat-none" style="display:none">No courses match.</p>' : empty)+
    '</div></main></div></div>';
}

/* ---------- view: generate ---------- */
function generateHTML(){
  const n = allCourses().length;
  return shellOpen("generate")+'<main><div class="gen">'+
    '<div class="gen-count">'+n+' course'+(n===1?"":"s")+' in your library</div>'+
    '<h1 class="gen-h">What can I help you learn?</h1>'+
    '<p class="gen-sub">Enter a topic below to generate a personalized course for it</p>'+
    '<input id="gtopic" class="gen-input" placeholder="Enter a topic" autocomplete="off">'+
    '<label class="gen-label">Choose the format</label>'+
    '<div class="fmt-row">'+
      '<button class="fmt active">'+IC.book+'<span>Course</span></button>'+
      '<button class="fmt disabled" disabled>'+IC.doc+'<span>Guide</span><span class="soon">soon</span></button>'+
      '<button class="fmt disabled" disabled>'+IC.map+'<span>Roadmap</span><span class="soon">soon</span></button>'+
    '</div>'+
    '<button class="btn btn-dark gen-btn" onclick="doGenerate()">'+IC.spark+' Generate</button>'+
    '<div id="genOut"></div>'+
    '</div></main></div></div>';
}

/* ---------- view: course ---------- */
function courseTabs(c){
  const v=view.name;
  const due=dueCards(c).length, nNotes=noteCount(c);
  const tab=(active,on,icon,label,badge)=>
    '<button class="ctab'+(active?" active":"")+'" onclick="'+on+'"><span>'+label+'</span>'+
    (badge?' <span class="due">'+badge+'</span>':"")+'</button>';
  return '<nav class="ctabs">'+
    tab(v==="outline"||v==="lesson"||v==="quiz","openOutline()",IC.book,"Outline","")+
    tab(v==="projects"||v==="project","openProjects()",IC.wrench,"Projects","")+
    tab(v==="review","openReview()",IC.brain,"Review",due)+
    ((c.glossary||[]).length?tab(v==="glossary","openGlossary()",IC.book,"Glossary",""):"")+
    tab(v==="notes","openNotes()",IC.note,"Notes",nNotes)+
  '</nav>';
}
// Compact circular progress ring (course header), matching the mockup.
function progRing(p){
  var r=13, c=2*Math.PI*r, off=(c*(1-p/100));
  return '<svg class="prog-ring" width="32" height="32" viewBox="0 0 32 32">'+
    '<circle cx="16" cy="16" r="'+r+'" fill="none" stroke="var(--accent-bg)" stroke-width="4"/>'+
    '<circle cx="16" cy="16" r="'+r+'" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" '+
    'stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 16 16)"/></svg>';
}
function courseTopbar(c){
  const home = view.name==="outline" || view.name==="map" || view.name==="projects" || view.name==="review" || view.name==="certificate" || view.name==="notes" || view.name==="glossary";
  let back;
  if(view.name==="project") back = '<button class="back" onclick="openProjects()">'+IC.chevL+' Back to projects</button>';
  else if(home) back = '<button class="back" onclick="openLibrary()">'+IC.chevL+' All courses</button>';
  else back = '<button class="back" onclick="openOutline()">'+IC.chevL+' Back to outline</button>';
  return '<div class="coursehead">'+
    '<div class="chead"><div class="ch-left">'+back+'</div>'+courseTabs(c)+
    '<div class="ch-right">'+pct(c)+'% complete</div></div>'+
    '</div>';
}
function courseSidebar(c){
  const d=getDone(c.slug), exp=getExpanded(c.slug), p=pct(c);
  const curMid=(view.name==="lesson"||view.name==="quiz") ? view.mid : null;
  let h='<aside><button class="side-title" onclick="openOutline()">'+esc(c.title)+'</button>'+
    '<div class="side-prog"><div class="side-bar"><span style="width:'+p+'%"></span></div><b>'+p+'%</b></div>'+
    '<label class="side-search">'+IC_SEARCH+'<input type="text" placeholder="Search Content" oninput="filterSide(this.value)"></label>';
  c.modules.forEach((m,i) => {
    const open = exp.has(m.id) || m.id===curMid;
    h+='<div class="mod-acc'+(open?" open":"")+'">'+
      '<button class="mod-head" onclick="toggleModule(\''+m.id+'\')"><span class="mod-num">'+(i+1)+'.</span>'+
      '<span class="mod-name">'+esc(m.title)+'</span>'+
      '<span class="chev'+(open?" down":"")+'">'+IC.chevR+'</span></button><div class="mod-lessons">';
    m.lessons.forEach(l => {
      const cur = view.name==="lesson" && view.lid===l.id;
      const ld = d.has(l.id);
      h+='<button class="sub-lesson'+(cur?" current":"")+'" onclick="openLesson(\''+m.id+'\',\''+l.id+'\')">'+
        '<span class="sub-dot'+(ld?" done":"")+'">'+(ld?IC.check:"")+'</span>'+
        '<span class="sub-name">'+esc(l.title)+'</span></button>';
    });
    h+='</div></div>';
  });
  return h+'</aside>';
}
function filterSide(q){
  q=(q||"").trim().toLowerCase();
  const a=document.querySelector(".layout>aside"); if(!a) return;
  a.classList.toggle("searching", !!q);
  a.querySelectorAll(".sub-lesson").forEach(function(b){ b.style.display = !q || b.textContent.toLowerCase().indexOf(q)>=0 ? "" : "none"; });
}
function studyPlanHTML(c){
  const plan=c.studyPlan;
  if(!plan || !plan.length) return "";
  let rows=plan.map(w =>
    '<div class="plan-week"><div class="plan-wk">Week '+w.week+(w.hours?' · '+w.hours+'h':'')+'</div>'+
    '<div class="plan-focus">'+esc(w.focus)+(w.items&&w.items.length?'<ul class="plan-items">'+w.items.map(i=>'<li>'+esc(i)+'</li>').join("")+'</ul>':"")+'</div></div>'
  ).join("");
  return '<details class="plan"><summary>'+IC.map+' Suggested study plan</summary><div class="plan-body">'+rows+'</div></details>';
}
function nextStepsHTML(c){
  const ns=c.nextSteps;
  if(!ns || !ns.length) return "";
  let items=ns.map(s => '<li><b>'+esc(s.title)+'</b>'+(s.why?' — '+esc(s.why):"")+'</li>').join("");
  return '<div class="nextsteps"><h2 class="psec">Where to go next</h2><ul>'+items+'</ul></div>';
}
function sourceLink(s){
  const t=esc(s.title||s.id);
  return s.url && /^https?:\/\//i.test(s.url) ? '<a href="'+esc(s.url).replace(/"/g,"&quot;")+'" target="_blank" rel="noopener">'+t+'</a>' : t;
}
function sourcesHTML(c){
  const src=c.sources;
  if(!src || !src.length) return "";
  let items=src.map(s => '<li>'+sourceLink(s)+(s.kind?'<span class="src-kind">'+esc(s.kind)+'</span>':"")+'</li>').join("");
  return '<div class="sources"><h2 class="psec">Sources</h2><ol>'+items+'</ol></div>';
}
function basedOnHTML(c,l){
  const cited=l.sources;
  if(!cited || !cited.length) return "";
  const byId={}; (c.sources||[]).forEach(s => { byId[s.id]=s; });
  const items=cited.map(r => sourceLink(byId[r.id]||{id:r.id})+(r.loc?' ('+esc(r.loc)+')':"")).join("; ");
  return '<p class="based-on"><b>Based on:</b> '+items+'</p>';
}
// "Continue learning" — the next few incomplete lessons as quick-launch cards.
function upNextHTML(c){
  const d=getDone(c.slug); const items=[];
  c.modules.forEach((m,mi)=>{ m.lessons.forEach((l,li)=>{ if(!d.has(l.id)) items.push({m,mi,l,li}); }); });
  if(!items.length) return "";
  const cards=items.slice(0,4).map(function(it){
    return '<button class="up-card" onclick="openLesson(\''+it.m.id+'\',\''+it.l.id+'\')">'+
      '<span class="up-ico">'+IC.play+'</span><span class="up-body">'+
      '<span class="up-eyebrow">Module '+(it.mi+1)+'</span>'+
      '<span class="up-title">'+esc(it.l.title)+'</span>'+
      '<span class="up-meta">Lesson '+(it.li+1)+' of '+it.m.lessons.length+'</span></span></button>';
  }).join("");
  return '<div class="upnext"><h2 class="upnext-h">'+(d.size?"Continue learning":"Start learning")+'</h2>'+
    '<div class="up-grid">'+cards+'</div></div>';
}
function landingStart(){
  const c=cur(), d=getDone(c.slug);
  for(const m of c.modules) for(const l of m.lessons) if(!d.has(l.id)){ openLesson(m.id,l.id); return; }
  const m=c.modules[0]; if(m && m.lessons[0]) openLesson(m.id,m.lessons[0].id);
}
function roadmapExpand(){
  const ds=[...document.querySelectorAll(".rm-mod")]; const open=!ds.every(x=>x.open);
  ds.forEach(x=>{ x.open=open; });
}
function filterRoadmap(q){
  q=(q||"").trim().toLowerCase();
  document.querySelectorAll(".rm-mod").forEach(function(dt){
    let any=false;
    dt.querySelectorAll(".rm-lesson").forEach(function(r){
      const show=!q || r.textContent.toLowerCase().indexOf(q)>=0;
      r.style.display=show?"":"none"; if(show) any=true;
    });
    dt.style.display=any?"":"none";
    if(q && any) dt.open=true;
  });
}
function outlineHTML(c){
  const d=getDone(c.slug), k=courseCounts(c), p=pct(c);
  const nq=c.modules.filter(m=>m.quiz && m.quiz.questions && m.quiz.questions.length).length;
  const inc=(icon,b,rest)=>'<li>'+icon+'<span><b>'+b+'</b> '+rest+'</span></li>';
  let h='<section class="hero"><div class="hero-in"><div class="hero-main">'+
    '<nav class="bc"><a onclick="openLibrary()">My Learning</a>'+IC.chevR+'<span>'+esc(c.title)+'</span></nav>'+
    '<div class="hero-meta">'+(c.difficulty?'<span class="hero-pill">'+esc(c.difficulty)+'</span>':"")+
    (k.hours?'<span>'+k.hours+'h</span>':"")+'<span>'+p+'% complete</span></div>'+
    '<h1 class="hero-h">'+esc(c.title)+'</h1><p class="hero-sub">'+esc(c.subtitle||"")+'</p>'+
    '<div class="hero-cta"><button class="btn btn-dark" onclick="landingStart()">'+(d.size?"Continue Learning":"Start Learning")+'</button>'+
    '<button class="btn hero-ghost" onclick="document.getElementById(\'roadmap\').scrollIntoView({behavior:\'smooth\'})">Course Content &darr;</button></div>'+
    '</div><div class="hero-card"><h3>What\'s included</h3><ul>'+
    inc(IC.doc, k.lessons+' lessons', 'across '+c.modules.length+' modules')+
    (nq?inc(IC.quiz, nq+' quizzes', 'with instant feedback'):"")+
    (k.challenges?inc(IC.bolt, k.challenges+' challenges', 'with hints and solutions'):"")+
    (k.projects?inc(IC.wrench, k.projects+' projects', 'to build'):"")+
    '</ul></div></div></section>';
  h+='<section class="sec">';
  if((c.outcomes||[]).length) h+='<div class="learn"><h2>What you\'ll learn</h2><ul>'+
    c.outcomes.map(o=>'<li><span class="ck">'+IC.check+'</span><span>'+esc(o)+'</span></li>').join("")+'</ul></div>';
  h+='<div class="about">'+
    (c.audience?'<div><h3>Who it\'s for</h3><p>'+esc(c.audience)+'</p></div>':"")+
    ((c.prerequisites||[]).length?'<div><h3>Prerequisites</h3><ul>'+c.prerequisites.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>':"")+
    '</div></section>';
  h+='<section class="roadmap" id="roadmap"><div class="rm-in">'+
    '<div class="rm-head"><h2>Learning Roadmap</h2><span>'+k.lessons+' Lessons'+(nq?' &bull; '+nq+' Quizzes':"")+'</span></div>'+
    '<div class="rm-tools"><label class="rm-search">'+IC_SEARCH+'<input type="text" placeholder="Search Lessons" oninput="filterRoadmap(this.value)"></label>'+
    '<button class="rm-expand" onclick="roadmapExpand()">Expand All &#8597;</button></div>';
  c.modules.forEach((m,mi) => {
    h+='<details class="rm-mod" id="blk-'+m.id+'"'+(mi===0?" open":"")+'><summary><span class="rm-n">'+(mi+1)+'.</span>'+
      '<span class="rm-t">'+esc(m.title)+'</span><span class="chev">'+IC.chevR+'</span></summary>'+
      (m.summary?'<p class="rm-sum">'+esc(m.summary)+'</p>':"");
    m.lessons.forEach(l => {
      const done=d.has(l.id);
      h+='<div class="rm-lesson" onclick="openLesson(\''+m.id+'\',\''+l.id+'\')"><span class="rm-dot'+(done?" done":"")+'">'+(done?IC.check:"")+'</span>'+
        '<a>'+esc(l.title)+'</a>'+typeTag(l)+'</div>';
    });
    h+='<div class="rm-lesson" onclick="openQuiz(\''+m.id+'\')"><span class="rm-dot"></span><a>Module quiz</a></div></details>';
  });
  h+='</div></section>';
  const faq=(c.faq||[]).map(f=>'<details class="faq"><summary>'+esc(f.q)+'</summary><div>'+marked.parse(String(f.a||""))+'</div></details>').join("");
  h+='<section class="sec tail">'+studyPlanHTML(c)+
    (faq?'<div class="included"><div class="inc-faq"><h3>FAQ</h3>'+faq+'</div></div>':"")+
    nextStepsHTML(c)+sourcesHTML(c)+'</section>';
  return h;
}
function lessonHTML(c){
  const m=findModule(c,view.mid), l=findLesson(c,view.mid,view.lid);
  const body=(c._bodies && c._bodies[l.id]) || "*Lesson content missing.*";
  const objs=(l.objectives||[]).map(o=>"<li>"+esc(o)+"</li>").join("");
  const d=getDone(c.slug).has(l.id);
  const s=seqFor(c), i=seqIndex();
  const mi=c.modules.indexOf(m)+1, li=m.lessons.findIndex(x=>x.id===l.id)+1;
  return '<div class="card lesson"><nav class="bc"><a onclick="openLibrary()">My Learning</a>'+IC.chevR+'<a onclick="openOutline()">'+esc(c.title)+'</a>'+IC.chevR+'<span>'+esc(m.title)+'</span></nav>'+
    '<h1 class="lesson-h1">'+esc(l.title)+typeTag(l)+'</h1>'+
    (objs?'<ul class="obj">'+objs+'</ul>':"")+'<hr class="rule">'+
    '<article class="read">'+marked.parse(body)+'</article>'+basedOnHTML(c,l)+
    '<div class="pager">'+
      '<button class="btn" '+(i<=0?"disabled":"")+' onclick="goPrev()">'+IC.chevL+' Previous</button>'+
      '<button class="btn btn-dark'+(d?" done":"")+'" onclick="toggleDone(\''+l.id+'\')">'+(d?IC.check+" Completed":"Mark as done")+'</button>'+
      '<button class="btn" '+(i>=s.length-1?"disabled":"")+' onclick="goNext()">Next '+IC.chevR+'</button>'+
    '</div></div>';
}
function quizShellHTML(c){
  const m=findModule(c,view.mid), mi=c.modules.indexOf(m)+1, s=seqFor(c);
  return '<div class="card"><div class="crumb">Module '+mi+'</div>'+
    '<h1 class="lesson-h1">'+esc(m.title)+' — Quiz</h1>'+
    '<p class="course-meta">'+m.quiz.questions.length+' questions · pick the best answer</p>'+
    '<div class="quiz-body" id="quizBody"></div><div class="score" id="score"></div>'+
    '<div class="pager"><button class="btn" onclick="goPrev()">'+IC.chevL+' Previous</button>'+
    '<button class="btn btn-dark" '+(seqIndex()>=s.length-1?"disabled":"")+' onclick="goNext()">Next '+IC.chevR+'</button></div></div>';
}
function mountQuiz(c){
  const m=findModule(c,view.mid), qb=document.getElementById("quizBody");
  let answered=0, correct=0;
  m.quiz.questions.forEach((q,qi) => {
    const card=document.createElement("div"); card.className="q";
    card.innerHTML='<p class="q-prompt"><span class="q-n">'+(qi+1)+'</span><span>'+esc(q.prompt)+'</span></p>';
    const opts=[];
    q.options.forEach((opt,oi) => {
      const b=document.createElement("button"); b.className="opt"; b.textContent=opt;
      b.onclick=()=>{ if(b.classList.contains("locked")) return;
        opts.forEach(o=>o.classList.add("locked"));
        const right=oi===q.answerIndex;
        if(right){ b.classList.add("correct"); correct++; } else { b.classList.add("wrong"); opts[q.answerIndex].classList.add("correct"); }
        answered++;
        const ex=document.createElement("div"); ex.className="explain";
        ex.innerHTML="<b>"+(right?"Correct.":"Not quite.")+"</b> "+esc(q.explanation);
        card.appendChild(ex);
        document.getElementById("score").textContent="Score: "+correct+" / "+answered+" answered";
        if(answered===m.quiz.questions.length) recordQuiz(c.slug, m.quiz.id, correct, answered); };
      opts.push(b); card.appendChild(b);
    });
    qb.appendChild(card);
  });
}
function mapHTML(c){
  const W=1160, cx=W/2;
  const modW=248, modH=50, lesW=268, lesH=46, lesGap=12, gapX=110, bandPad=54, titleH=120;
  let y=titleH;
  const nodes=[], lessons=[], conns=[];
  c.modules.forEach((m,i) => {
    const right = i%2===0, n=m.lessons.length, dir = right?1:-1;
    const blockH = n*lesH + (n-1)*lesGap;
    const bandH = Math.max(modH+bandPad, blockH+bandPad);
    const cyy = y + bandH/2;
    nodes.push({cy:cyy, mid:m.id, label:m.title});
    const blockTop = cyy - blockH/2;
    const lx = right ? cx+modW/2+gapX : cx-modW/2-gapX-lesW;
    const mEdge = right ? cx+modW/2 : cx-modW/2;
    m.lessons.forEach((l,j) => {
      const ly = blockTop + j*(lesH+lesGap), lcy = ly + lesH/2;
      lessons.push({x:lx, y:ly, mid:m.id, lid:l.id, label:l.title});
      const lEdge = right ? lx : lx+lesW;
      const c1 = mEdge + dir*gapX*0.5, c2 = lEdge - dir*gapX*0.5;
      conns.push("M "+mEdge+" "+cyy+" C "+c1+" "+cyy+", "+c2+" "+lcy+", "+lEdge+" "+lcy);
    });
    y += bandH;
  });
  const H = y + 24;
  const firstCy=nodes[0].cy, lastCy=nodes[nodes.length-1].cy;
  let svg='<svg class="map-svg" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">';
  svg+='<foreignObject x="'+(cx-280)+'" y="54" width="560" height="48"><div xmlns="http://www.w3.org/1999/xhtml" class="map-title-fo">'+esc(c.title)+'</div></foreignObject>';
  svg+='<line x1="'+cx+'" y1="22" x2="'+cx+'" y2="48" stroke="#6366F1" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>';
  svg+='<line x1="'+cx+'" y1="106" x2="'+cx+'" y2="'+lastCy+'" stroke="#4F46E5" stroke-width="3"/>';
  conns.forEach(p => svg+='<path d="'+p+'" fill="none" stroke="#6366F1" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>');
  lessons.forEach(l => svg+='<foreignObject x="'+l.x+'" y="'+l.y+'" width="'+lesW+'" height="'+lesH+'"><div xmlns="http://www.w3.org/1999/xhtml" class="mapbox lesbox" onclick="openLesson(\''+l.mid+'\',\''+l.lid+'\')">'+esc(l.label)+'</div></foreignObject>');
  nodes.forEach(nd => svg+='<foreignObject x="'+(cx-modW/2)+'" y="'+(nd.cy-modH/2)+'" width="'+modW+'" height="'+modH+'"><div xmlns="http://www.w3.org/1999/xhtml" class="mapbox modbox" onclick="openModuleFromMap(\''+nd.mid+'\')">'+esc(nd.label)+'</div></foreignObject>');
  svg+='</svg>';
  return '<div class="card map-card"><div class="map-wrap">'+svg+'</div></div>';
}

/* ---------- render ---------- */
function projectsHTML(c){
  const all = c.projects || [];
  // Non-capstone first (in order), capstone(s) last — the hard finisher.
  const projects = all.slice().sort((a,b) => (a.capstone?1:0) - (b.capstone?1:0));
  let h='<div class="card"><h1 class="course-h">Projects</h1>'+
    '<p class="course-meta">'+projects.length+' end-to-end, interview-ready builds for this course</p>';
  if(!projects.length){
    h+='<p class="course-meta" style="margin-top:18px">This course has no projects yet.</p></div>';
    return h;
  }
  h+='<div class="proj-grid">';
  projects.forEach((pr,i) => {
    const skills=(pr.skills||[]).slice(0,4).map(s=>'<span class="ptag">'+esc(s)+'</span>').join("");
    const hrs = pr.estimatedHours ? '<span class="ptime">~'+pr.estimatedHours+'h</span>' : "";
    const badge = pr.capstone ? '<span class="pill pill-cap">'+IC.award+' Capstone</span>'
                              : (pr.difficulty?'<span class="pill">'+esc(pr.difficulty)+'</span>':"");
    h+='<button class="pcard'+(pr.capstone?" pcard-cap":"")+'" onclick="openProject(\''+pr.id+'\')">'+
      '<div class="pcard-top"><span class="pnum">'+(i+1)+'</span>'+
      badge+hrs+'</div>'+
      '<h3 class="pcard-title">'+esc(pr.title)+'</h3>'+
      '<p class="pcard-sum">'+esc(pr.summary)+'</p>'+
      (skills?'<div class="ptags">'+skills+'</div>':"")+
      '<span class="pcard-go">Open project '+IC.arrow+'</span></button>';
  });
  return h+'</div></div>';
}
function projectHTML(c){
  const projects = c.projects || [];
  const idx = projects.findIndex(p => p.id===view.pid);
  const pr = projects[idx]; if(!pr) return projectsHTML(c);
  const tagRow = (arr,cls) => (arr&&arr.length) ? '<div class="ptags">'+arr.map(s=>'<span class="'+cls+'">'+esc(s)+'</span>').join("")+'</div>' : "";
  const ul = (arr) => '<ul class="plist">'+arr.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul>';
  const ol = (arr) => '<ol class="psteps">'+arr.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol>';
  const section = (title,body) => body ? '<h2 class="psec">'+title+'</h2>'+body : "";
  let meta=[];
  if(pr.capstone) meta.push('<span class="pill pill-cap">'+IC.award+' Capstone</span>');
  if(pr.difficulty) meta.push('<span class="pill">'+esc(pr.difficulty)+'</span>');
  if(pr.estimatedHours) meta.push('<span class="ptime">~'+pr.estimatedHours+'h</span>');
  return '<div class="card">'+
    '<div class="crumb">Project '+(idx+1)+' of '+projects.length+'</div>'+
    '<h1 class="lesson-h1">'+esc(pr.title)+'</h1>'+
    (meta.length?'<div class="pmeta">'+meta.join("")+'</div>':"")+
    '<p class="proj-summary">'+esc(pr.summary)+'</p>'+
    tagRow(pr.skills,"ptag")+tagRow(pr.techStack,"ttag")+
    '<hr class="rule">'+
    section("The scenario", '<p class="ptext">'+esc(pr.scenario)+'</p>')+
    section("Requirements", ul(pr.requirements))+
    section("Build it step by step", ol(pr.milestones))+
    section("Stretch goals", pr.stretchGoals&&pr.stretchGoals.length?ul(pr.stretchGoals):"")+
    section("Deliverables", pr.deliverables&&pr.deliverables.length?ul(pr.deliverables):"")+
    dodHTML(c,pr)+
    '<div class="iv"><h2 class="psec" style="margin-top:0">'+IC.spark+' How to talk about this in an interview</h2>'+ul(pr.interviewAngle)+'</div>'+
    '<div class="pager">'+
      '<button class="btn" '+(idx<=0?"disabled":"")+' onclick="openProject(\''+(projects[idx-1]||{}).id+'\')">'+IC.chevL+' Previous</button>'+
      '<button class="btn" onclick="openProjects()">All projects</button>'+
      '<button class="btn" '+(idx>=projects.length-1?"disabled":"")+' onclick="openProject(\''+(projects[idx+1]||{}).id+'\')">Next '+IC.chevR+'</button>'+
    '</div></div>';
}

/* ---------- lesson enhancement: interactive diagrams ---------- */
function enhanceLesson(){
  const art=document.querySelector("article.read");
  if(art){ enhanceDiagrams(art); enhanceChecks(art); enhanceQuizzes(art); enhanceFills(art); enhanceChallenges(art); highlightCode(art); enhanceRunnable(art); enhanceCallouts(art); enhanceZoom(art); enhanceSectionNav(art); applyHighlights(art); }
}
// A sticky "section tab" rail built from the lesson's real H2 headings — the
// data-honest version of the mockup's lesson tabs (jump + scroll-spy active).
function enhanceSectionNav(art){
  const hs=[].slice.call(art.querySelectorAll("h2"));
  if(hs.length<2) return;
  const nav=document.createElement("nav"); nav.className="sectnav";
  const btns=hs.map(function(h,i){
    if(!h.id) h.id="sec-"+i;
    const b=document.createElement("button"); b.className="sectpill"; b.type="button"; b.textContent=h.textContent;
    b.onclick=function(){ h.scrollIntoView({behavior:"smooth",block:"start"}); };
    nav.appendChild(b); return b;
  });
  art.parentNode.insertBefore(nav, art);
  if("IntersectionObserver" in window){
    let active=-1;
    const io=new IntersectionObserver(function(ents){
      ents.forEach(function(e){ if(e.isIntersecting){ const i=hs.indexOf(e.target);
        if(i>=0 && i!==active){ active=i; btns.forEach((x,j)=>x.classList.toggle("on",j===i)); } } });
    },{rootMargin:"-90px 0px -70% 0px"});
    hs.forEach(h=>io.observe(h));
    btns[0].classList.add("on");
  }
}
function enhanceDiagrams(art){
  art.querySelectorAll("pre > code.language-diagram").forEach(code => {
    let spec; try{ spec=JSON.parse(code.textContent); }catch(e){ return; }
    const el=buildDiagram(spec);
    const pre=code.parentElement; pre.parentNode.replaceChild(el, pre);
  });
}
// Inline check-questions: ```check { "q": "...", "a": "...", "hint": "..." } ``` → collapsible "Show answer".
function enhanceChecks(art){
  art.querySelectorAll("pre > code.language-check").forEach(code => {
    let spec; try{ spec=JSON.parse(code.textContent); }catch(e){ return; }
    if(!spec || !spec.q) return;
    const box=document.createElement("div"); box.className="lesson-check";
    const ans=document.createElement("div"); ans.className="lc-a"; ans.hidden=true;
    ans.innerHTML=marked.parse(String(spec.a||""));
    const btn=document.createElement("button"); btn.className="lc-toggle"; btn.type="button";
    btn.textContent="Show answer";
    btn.onclick=()=>{ ans.hidden=!ans.hidden; btn.textContent=ans.hidden?"Show answer":"Hide answer"; };
    box.innerHTML='<div class="lc-q"><span class="lc-n">?</span><span>'+esc(spec.q)+'</span></div>'+
      (spec.hint?'<div class="lc-hint">Hint: '+esc(spec.hint)+'</div>':"");
    box.appendChild(btn); box.appendChild(ans);
    const pre=code.parentElement; pre.parentNode.replaceChild(box, pre);
  });
}
// Callouts: GitHub-style "> [!NOTE]" admonitions OR educative-style "> **Note:** ..." blockquotes.
function enhanceCallouts(art){
  const VAR={ note:"note", tip:"tip", warning:"warning", "watch out":"warning", caution:"warning",
              important:"key", key:"key", "key idea":"key" };
  const LABEL={ note:"Note", tip:"Tip", warning:"Warning", key:"Key idea" };
  art.querySelectorAll("blockquote").forEach(bq => {
    const text=(bq.textContent||"").trim();
    const adm=text.match(/^\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]/i);
    let variant=null, marker=false;
    if(adm){ variant=VAR[adm[1].toLowerCase()]; marker=true; }
    else {
      const strong=bq.querySelector("strong");
      const s=strong ? strong.textContent.replace(/:\s*$/,"").trim().toLowerCase() : "";
      if(VAR[s]) variant=VAR[s];
    }
    if(!variant) return;
    bq.classList.add("callout","callout-"+variant);
    if(marker){
      const p=bq.querySelector("p");
      if(p) p.innerHTML=p.innerHTML.replace(/^\s*\[![A-Za-z]+\]\s*(<br\s*\/?>)?\s*/i,"");
      const lab=document.createElement("div"); lab.className="callout-label"; lab.textContent=LABEL[variant]||"Note";
      bq.insertBefore(lab, bq.firstChild);
    }
  });
}
// Click an image to zoom it (lightbox); inline SVG diagrams stay interactive.
function enhanceZoom(art){
  art.querySelectorAll("img").forEach(img => {
    img.classList.add("zoomable");
    img.addEventListener("click", () => {
      const ov=document.createElement("div"); ov.className="lightbox";
      const big=document.createElement("img"); big.src=img.src; big.alt=img.alt||"";
      ov.appendChild(big); ov.onclick=()=>ov.remove();
      document.body.appendChild(ov);
    });
  });
}
// ---------- offline syntax highlighting ----------
var HL_LANG = {
  go: { line:["//"], block:true, sq:true,
        kw:"break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var".split(" "),
        ty:"bool string int int8 int16 int32 int64 uint uintptr uint8 uint16 uint32 uint64 byte rune float32 float64 complex64 complex128 error any comparable".split(" "),
        lit:"true false nil iota".split(" ") },
  bash:{ line:["#"], block:false, sq:true,
        kw:"if then else elif fi for while do done case esac in function return export local readonly set echo cd exit".split(" "), ty:[], lit:["true","false"] },
  json:{ line:[], block:false, sq:false, kw:[], ty:[], lit:["true","false","null"] },
  sql:{ line:["--"], block:true, sq:true,
        kw:"select from where group by order having limit insert update delete into values set join left right inner outer on as and or not null create table index primary key".split(" "), ty:[], lit:["true","false","null"] }
};
HL_LANG.sh = HL_LANG.bash; HL_LANG.shell = HL_LANG.bash; HL_LANG.golang = HL_LANG.go;
HL_LANG.js = { line:["//"], block:true, sq:true,
  kw:"const let var function return if else for while do switch case break continue new class extends typeof instanceof in of await async yield throw try catch finally import export default delete void".split(" "),
  ty:[], lit:"true false null undefined this".split(" ") };
HL_LANG.javascript = HL_LANG.js; HL_LANG.ts = HL_LANG.js; HL_LANG.typescript = HL_LANG.js;

HL_LANG.python = { line:["#"], block:false, sq:true,
  kw:"def return if elif else for while in not and or is import from as class try except finally raise with lambda pass break continue yield global nonlocal assert del async await".split(" "),
  ty:"int str float bool list dict set tuple bytes object".split(" "), lit:"True False None self".split(" ") };
HL_LANG.py = HL_LANG.python;

var LANG_FILE={python:"main.py",py:"main.py",go:"main.go",golang:"main.go",bash:"shell",sh:"shell",shell:"shell",
  json:"data.json",sql:"query.sql",js:"script.js",javascript:"script.js",ts:"main.ts",typescript:"main.ts"};
function highlightCode(art){
  art.querySelectorAll("pre > code").forEach(code => {
    if(code.dataset.hl) return;
    var cls=code.className||"";
    if(/language-(diagram|check|quiz|fill|challenge|output)/.test(cls)) return;
    var m=cls.match(/language-([\w-]+)/);
    var lang=m?m[1].toLowerCase():"go";                         // course is Go-first; default to go
    var spec=HL_LANG[lang]||HL_LANG.go;
    code.innerHTML=tokenizeCode(code.textContent, spec);
    code.dataset.hl="1";
    buildCodeCard(code.parentElement, code, lang);
  });
}

function tokenizeCode(src, spec){
  var kw=new Set(spec.kw), ty=new Set(spec.ty), lit=new Set(spec.lit);
  // build a combined matcher: comments, strings, numbers, identifiers
  var parts=[];
  if(spec.block) parts.push("\\/\\*[\\s\\S]*?\\*\\/");
  (spec.line||[]).forEach(function(p){ parts.push(escapeRe(p)+"[^\\n]*"); });
  var commentRe = parts.length ? "("+parts.join("|")+")" : "()";
  var strParts=['`[^`]*`','"(?:\\\\.|[^"\\\\])*"'];
  if(spec.sq) strParts.push("'(?:\\\\.|[^'\\\\])*'");
  var re=new RegExp(commentRe+"|("+strParts.join("|")+")|(\\b0[xX][0-9a-fA-F]+\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)|([A-Za-z_]\\w*)","g");
  var out="", last=0, mt;
  while((mt=re.exec(src))){
    out+=esc(src.slice(last, mt.index));
    last=re.lastIndex;
    if(mt[1]) out+='<span class="tk-c">'+esc(mt[1])+'</span>';
    else if(mt[2]) out+='<span class="tk-s">'+esc(mt[2])+'</span>';
    else if(mt[3]) out+='<span class="tk-n">'+esc(mt[3])+'</span>';
    else if(mt[4]){
      var w=mt[4], rest=src.slice(re.lastIndex);
      if(kw.has(w)) out+='<span class="tk-k">'+esc(w)+'</span>';
      else if(ty.has(w)) out+='<span class="tk-t">'+esc(w)+'</span>';
      else if(lit.has(w)) out+='<span class="tk-l">'+esc(w)+'</span>';
      else if(/^\s*\(/.test(rest)) out+='<span class="tk-f">'+esc(w)+'</span>'; // function call
      else out+=esc(w);
    }
  }
  out+=esc(src.slice(last));
  return out;
}
function escapeRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }

// Wrap a highlighted <pre> in a "code card": filename bar + line-number gutter + copy.
function buildCodeCard(pre, code, lang){
  if(!pre || pre.dataset.card) return;
  pre.dataset.card="1";
  var n=code.textContent.replace(/\n+$/,"").split("\n").length;
  var card=document.createElement("div"); card.className="codecard"; card.dataset.lang=lang;
  var bar=document.createElement("div"); bar.className="codebar";
  var name=document.createElement("span"); name.className="codename"; name.textContent=LANG_FILE[lang]||lang;
  var copy=document.createElement("button"); copy.type="button"; copy.className="codecopy"; copy.innerHTML=IC.copy+"<span>Copy</span>";
  copy.onclick=function(){ copyText(code.textContent, copy); };
  bar.appendChild(name); bar.appendChild(copy);
  var body=document.createElement("div"); body.className="codebody";
  var gutter=document.createElement("div"); gutter.className="codegutter";
  var g=""; for(var i=1;i<=n;i++) g+="<div>"+i+"</div>"; gutter.innerHTML=g;
  pre.parentNode.insertBefore(card, pre);
  card.appendChild(bar); card.appendChild(body);
  body.appendChild(gutter); body.appendChild(pre);
}

function mdInline(s){ return marked.parseInline ? marked.parseInline(String(s==null?"":s)) : esc(s); }
function widgetSpec(code){ try{ return JSON.parse(code.textContent); }catch(e){ return null; } }
function swapPre(code, node){ const pre=code.parentElement; pre.parentNode.replaceChild(node, pre); }
function isJSLang(l){ return l==="js" || l==="javascript"; }

function enhanceQuizzes(art){
  art.querySelectorAll("pre > code.language-quiz").forEach(code => {
    const s=widgetSpec(code);
    if(!s || !s.q || !Array.isArray(s.options)) return;
    const ans=new Set([].concat(s.answer));
    const multi=ans.size>1;
    const box=document.createElement("div"); box.className="lesson-quiz";
    box.innerHTML='<div class="lw-tag">Quiz</div><div class="lc-q"><span class="lc-n">?</span><span>'+mdInline(s.q)+'</span></div>'+
      (multi?'<div class="lc-hint">Select all that apply.</div>':"");
    const picked=new Set(), opts=[];
    const grade=()=>{
      opts.forEach((o,k)=>{ o.classList.add("locked"); o.classList.remove("sel");
        if(ans.has(k)) o.classList.add("correct"); else if(picked.has(k)) o.classList.add("wrong"); });
      const right=picked.size===ans.size && [...picked].every(k=>ans.has(k));
      const ex=document.createElement("div"); ex.className="explain";
      ex.innerHTML="<b>"+(right?"Correct.":"Not quite.")+"</b> "+mdInline(s.explain||"");
      box.appendChild(ex);
      if(check) check.remove();
    };
    let check=null;
    s.options.forEach((opt,k)=>{
      const b=document.createElement("button"); b.type="button"; b.className="opt"; b.innerHTML=mdInline(opt);
      b.onclick=()=>{ if(b.classList.contains("locked")) return;
        if(multi){ picked.has(k)?picked.delete(k):picked.add(k); b.classList.toggle("sel"); }
        else { picked.add(k); grade(); } };
      opts.push(b); box.appendChild(b);
    });
    if(multi){ check=document.createElement("button"); check.type="button"; check.className="lc-toggle"; check.textContent="Check answer";
      check.onclick=()=>{ if(picked.size) grade(); }; box.appendChild(check); }
    swapPre(code, box);
  });
}

function enhanceFills(art){
  art.querySelectorAll("pre > code.language-fill").forEach(code => {
    const s=widgetSpec(code);
    if(!s || !s.q || !Array.isArray(s.answers) || !s.answers.length) return;
    const norm=x=>String(x).trim().toLowerCase();
    const box=document.createElement("div"); box.className="lesson-quiz";
    box.innerHTML='<div class="lw-tag">Fill in the blank</div><div class="lc-q"><span class="lc-n">?</span><span>'+mdInline(s.q)+'</span></div>';
    const row=document.createElement("div"); row.className="fill-row";
    const inp=document.createElement("input"); inp.type="text"; inp.className="fill-in"; inp.placeholder="Your answer";
    const btn=document.createElement("button"); btn.type="button"; btn.className="lc-toggle"; btn.textContent="Check";
    const show=document.createElement("button"); show.type="button"; show.className="lc-toggle"; show.textContent="Show answer";
    const out=document.createElement("div"); out.className="explain"; out.hidden=true;
    const reveal=ok=>{ out.hidden=false;
      out.innerHTML="<b>"+(ok?"Correct.":"Answer:")+"</b> "+(ok?"":"<code>"+esc(s.answers[0])+"</code> ")+mdInline(s.explain||""); };
    btn.onclick=()=>{ const ok=s.answers.some(a=>norm(a)===norm(inp.value));
      inp.classList.toggle("ok",ok); inp.classList.toggle("no",!ok);
      if(ok) reveal(true); else { out.hidden=false; out.innerHTML="<b>Not quite.</b> Try again, or show the answer."; } };
    inp.onkeydown=e=>{ if(e.key==="Enter") btn.onclick(); };
    show.onclick=()=>reveal(false);
    row.appendChild(inp); row.appendChild(btn); row.appendChild(show);
    box.appendChild(row); box.appendChild(out);
    swapPre(code, box);
  });
}

function runJS(src, calls, cb){
  const body='self.onmessage=function(e){var o=[];var f=function(a){return [].map.call(a,function(x){return typeof x==="object"&&x!==null?JSON.stringify(x):String(x);}).join(" ");};'+
    'console.log=console.info=console.warn=console.error=function(){o.push(f(arguments));};var r=[];'+
    'try{var t=(0,eval)(e.data.src+"\\n;["+e.data.calls.map(function(c){return "function(){return ("+c+")}";}).join(",")+"]");'+
    't.forEach(function(fn){try{r.push({v:JSON.stringify(fn())});}catch(x){r.push({e:String(x)});}});}catch(x){o.push(String(x));}'+
    'setTimeout(function(){postMessage({out:o.join("\\n"),res:r});},e.data.calls.length?0:150);};';
  let w;
  try{ w=new Worker(URL.createObjectURL(new Blob([body],{type:"text/javascript"}))); }catch(e){ cb(null); return; }
  const timer=setTimeout(()=>{ w.terminate(); cb({out:"Timed out after 3s (infinite loop?)",res:[]}); },3000);
  w.onmessage=e=>{ clearTimeout(timer); w.terminate(); cb(e.data); };
  w.onerror=()=>{ clearTimeout(timer); w.terminate(); cb(null); };
  w.postMessage({src:src,calls:calls||[]});
}

function enhanceRunnable(art){
  art.querySelectorAll(".codecard").forEach(card => {
    if(card.dataset.run) return;
    const lang=card.dataset.lang||"";
    const next=card.nextElementSibling;
    const outCode=next && next.tagName==="PRE" && next.querySelector("code.language-output");
    const live=isJSLang(lang);
    if(!outCode && !live) return;
    card.dataset.run="1";
    const expected=outCode ? outCode.textContent.replace(/\n+$/,"") : null;
    if(outCode) next.remove();
    const code=card.querySelector("pre > code");
    const bar=card.querySelector(".codebar");
    const run=document.createElement("button"); run.type="button"; run.className="coderun"; run.innerHTML=IC.play+"<span>Run</span>";
    bar.insertBefore(run, bar.lastChild);
    const out=document.createElement("div"); out.className="codeout"; out.hidden=true;
    card.appendChild(out);
    const show=(label,text)=>{ out.hidden=false; out.innerHTML='<div class="codeout-h">'+label+'</div><pre>'+esc(text||"(no output)")+'</pre>'; };
    if(live){ code.contentEditable="true"; code.spellcheck=false; card.classList.add("editable"); }
    run.onclick=()=>{
      if(!live){ show("Output", expected); return; }
      show("Output", "Running…");
      runJS(code.textContent, [], r=>{ if(r) show("Output", r.out); else show("Expected output", expected); });
    };
  });
}

function enhanceChallenges(art){
  art.querySelectorAll("pre > code.language-challenge").forEach(code => {
    const s=widgetSpec(code);
    if(!s || !s.prompt) return;
    const lang=String(s.lang||"").toLowerCase();
    const tests=Array.isArray(s.tests)?s.tests:[];
    const hints=Array.isArray(s.hints)?s.hints:[];
    const box=document.createElement("div"); box.className="lesson-challenge";
    box.innerHTML='<div class="lw-tag ch">Challenge</div>'+(s.title?'<h3 class="ch-title">'+esc(s.title)+'</h3>':"")+
      '<div class="ch-prompt">'+marked.parse(String(s.prompt))+'</div>';
    const ta=document.createElement("textarea"); ta.className="ch-code"; ta.spellcheck=false;
    ta.value=s.starter||""; ta.rows=Math.min(22, Math.max(6, ta.value.split("\n").length+1));
    ta.onkeydown=e=>{ if(e.key==="Tab"){ e.preventDefault(); const a=ta.selectionStart; ta.setRangeText("  ", a, ta.selectionEnd, "end"); } };
    box.appendChild(ta);
    const row=document.createElement("div"); row.className="ch-actions";
    const res=document.createElement("div"); res.className="ch-results"; res.hidden=true;
    const mk=(label,cls)=>{ const b=document.createElement("button"); b.type="button"; b.className=cls; b.textContent=label; row.appendChild(b); return b; };
    if(isJSLang(lang) && tests.length){
      mk("Run tests","btn btn-dark").onclick=()=>{
        res.hidden=false; res.innerHTML="Running…";
        runJS(ta.value, tests.map(t=>t.call), r=>{
          if(!r){ res.innerHTML="Could not run code in this browser. Compare with the solution instead."; return; }
          let pass=0;
          const rows=tests.map((t,k)=>{ const got=r.res[k]||{e:r.out||"did not run"};
            const ok=got.e===undefined && got.v===JSON.stringify(t.expect); if(ok) pass++;
            return '<div class="ch-test '+(ok?"ok":"no")+'"><code>'+esc(t.call)+'</code><span>'+(ok?"passed":"expected "+esc(JSON.stringify(t.expect))+", got "+esc(got.e!==undefined?got.e:String(got.v)))+'</span></div>'; }).join("");
          res.innerHTML='<div class="ch-score '+(pass===tests.length?"ok":"no")+'">'+pass+" / "+tests.length+' tests passed</div>'+rows+
            (r.out?'<div class="codeout-h">Console</div><pre>'+esc(r.out)+'</pre>':"");
        });
      };
    }
    if(s.starter!=null) mk("Reset","btn").onclick=()=>{ ta.value=s.starter||""; };
    if(hints.length){
      let shown=0;
      const hb=mk("Show hint (0/"+hints.length+")","btn");
      const hl=document.createElement("ol"); hl.className="ch-hints"; hl.hidden=true;
      hb.onclick=()=>{ if(shown>=hints.length) return; hl.hidden=false;
        const li=document.createElement("li"); li.innerHTML=mdInline(hints[shown]); hl.appendChild(li); shown++;
        hb.textContent="Show hint ("+shown+"/"+hints.length+")"; hb.disabled=shown>=hints.length; };
      box.appendChild(row); box.appendChild(hl);
    } else box.appendChild(row);
    box.appendChild(res);
    if(s.solution){
      const sol=document.createElement("div"); sol.className="ch-solution"; sol.hidden=true;
      const pre=document.createElement("pre"); const c=document.createElement("code");
      if(lang) c.className="language-"+lang; c.textContent=s.solution; pre.appendChild(c);
      sol.appendChild(pre);
      if(s.explain){ const ex=document.createElement("div"); ex.className="ch-explain"; ex.innerHTML=marked.parse(String(s.explain)); sol.appendChild(ex); }
      const sb=mk("Show solution","btn");
      sb.onclick=()=>{ sol.hidden=!sol.hidden; sb.textContent=sol.hidden?"Show solution":"Hide solution"; };
      box.appendChild(sol);
    }
    if(s.expectedOutput){ const eo=document.createElement("div"); eo.className="codeout";
      eo.innerHTML='<div class="codeout-h">Expected output</div><pre>'+esc(s.expectedOutput)+'</pre>'; box.insertBefore(eo, row); }
    swapPre(code, box);
  });
}

const LESSON_TYPES={ challenge:"Challenge", project:"Project", "case-study":"Case study" };
function typeTag(l){ return LESSON_TYPES[l.type] ? '<span class="ltype ltype-'+l.type+'">'+LESSON_TYPES[l.type]+'</span>' : ""; }
function courseCounts(c){
  const bodies=Object.values(c._bodies||{}).join("\n");
  const n=re=>(bodies.match(re)||[]).length;
  const codeLangs=n(/^```(?!diagram|check|quiz|fill|challenge|output)[a-zA-Z]/gm);
  return {
    lessons: totalLessons(c),
    quizzes: c.modules.filter(m=>m.quiz && m.quiz.questions && m.quiz.questions.length).length + n(/^```(quiz|fill|check)\s*$/gm),
    challenges: n(/^```challenge\s*$/gm),
    playgrounds: n(/^```output\s*$/gm) + Math.max(0, n(/^```(js|javascript)\s*$/gm) - n(/^```(js|javascript)\s*\n(?:(?!```)[\s\S])*```\s*\n+```output/gm)),
    illustrations: n(/^```diagram\s*$/gm) + n(/<figure class=["']diagram["']/g),
    snippets: codeLangs,
    projects: (c.projects||[]).length,
    hours: c.estimatedMinutes ? Math.max(1, Math.round(c.estimatedMinutes/60)) : 0
  };
}
function includedHTML(c){
  const k=courseCounts(c);
  const list=(title,arr)=> arr && arr.length ? '<div class="inc-col"><h3>'+title+'</h3><ul>'+arr.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>' : "";
  return '<div class="included"><p class="inc-meta">'+
    [c.difficulty?esc(c.difficulty):"",k.lessons+" lessons",k.projects?k.projects+" projects":"",k.hours?k.hours+"h":""].filter(Boolean).join(" · ")+'</p>'+
    (c.audience?'<p class="inc-aud"><b>Who it\'s for:</b> '+esc(c.audience)+'</p>':"")+
    '<div class="inc-cols">'+list("What you'll learn",c.outcomes)+list("Prerequisites",c.prerequisites)+'</div>'+
    '</div>';
}

function buildDiagram(spec){
  const steps=spec.steps||[]; const vb=spec.viewBox||"0 0 600 320"; const shared=spec.shared||"";
  let i=0, playing=false, timer=null;
  const root=document.createElement("figure"); root.className="diagram dplayer";
  const canvas=document.createElement("div"); canvas.className="dcanvas";
  const cap=document.createElement("figcaption"); cap.className="dcap";
  const ctrls=document.createElement("div"); ctrls.className="dctrls";
  const playBtn=document.createElement("button"); playBtn.className="dbtn";
  const prevBtn=document.createElement("button"); prevBtn.className="dbtn"; prevBtn.innerHTML=IC.chevL;
  const nextBtn=document.createElement("button"); nextBtn.className="dbtn"; nextBtn.innerHTML=IC.chevR;
  const dots=document.createElement("div"); dots.className="ddots";
  const lbl=document.createElement("span"); lbl.className="dlbl";
  steps.forEach((s,k)=>{ const d=document.createElement("button"); d.className="ddot"; d.onclick=()=>{stop();i=k;frame();}; dots.appendChild(d); });
  function frame(){
    canvas.innerHTML='<svg viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg">'+shared+(steps[i]&&steps[i].svg||"")+'</svg>';
    cap.textContent=(steps[i]&&steps[i].caption)||"";
    lbl.textContent=(i+1)+" / "+steps.length;
    [...dots.children].forEach((d,k)=>d.classList.toggle("on",k===i));
    playBtn.innerHTML=playing?IC.pause:IC.play;
  }
  function next(){ i=(i+1)%steps.length; frame(); }
  function prev(){ i=(i-1+steps.length)%steps.length; frame(); }
  function play(){ playing=true; frame(); timer=setInterval(()=>{ i=(i+1)%steps.length; frame(); }, 1800); }
  function stop(){ playing=false; if(timer){clearInterval(timer);timer=null;} frame(); }
  playBtn.onclick=()=>{ playing?stop():play(); };
  prevBtn.onclick=()=>{ stop(); prev(); };
  nextBtn.onclick=()=>{ stop(); next(); };
  ctrls.appendChild(playBtn); ctrls.appendChild(prevBtn); ctrls.appendChild(dots); ctrls.appendChild(nextBtn); ctrls.appendChild(lbl);
  root.appendChild(canvas); root.appendChild(cap); root.appendChild(ctrls);
  frame();
  return root;
}

/* ---------- lesson AI tutor (offline prompt bridge) ---------- */
function askTutor(mid,lid){
  const c=cur(); const l=findLesson(c,mid,lid); const body=(c._bodies&&c._bodies[lid])||"";
  const q=(document.getElementById("tutorQ").value||"").trim();
  if(!q){ toast("Type a question first"); return; }
  const prompt="I'm working through this lesson and have a question.\n\n# Lesson: "+l.title+"\n\n"+body+"\n\n# My question\n"+q+"\n\nPlease answer in the context of this lesson, with a short example if it helps.";
  copyText(prompt, document.getElementById("tutorAsk"));
}

/* ---------- spaced-repetition review (SM-2) ---------- */
function reviewCards(c){
  const cards=[];
  c.modules.forEach((m,mi) => (m.quiz && m.quiz.questions || []).forEach(q => {
    cards.push({ id:c.slug+":"+q.id, front:q.prompt, back:q.options[q.answerIndex]+" — "+q.explanation, src:"Module "+(mi+1) });
  }));
  (c.glossary||[]).forEach((g,i) => cards.push({ id:c.slug+":g"+i, front:g.term, back:g.definition, src:"Glossary" }));
  cardStore(c.slug).forEach(cc => cards.push({ id:c.slug+":"+cc.id, front:cc.front, back:cc.back, src:cc.src||"My card" }));
  return cards;
}
function reviewState(slug){ try{ return JSON.parse(localStorage.getItem("course-review:"+slug)||"{}"); }catch{ return {}; } }
function saveReviewState(slug,s){ try{ localStorage.setItem("course-review:"+slug, JSON.stringify(s)); }catch{} }
function dueCards(c){ const st=reviewState(c.slug), now=Date.now();
  return reviewCards(c).filter(card => { const s=st[card.id]; return !s || new Date(s.due).getTime()<=now; }); }
function rateCard(cardId, quality){
  const c=cur(); const st=reviewState(c.slug); let s=st[cardId]||{ef:2.5,interval:0,reps:0};
  if(quality<3){ s.reps=0; s.interval=1; }
  else { s.reps++; s.interval = s.reps===1?1 : s.reps===2?6 : Math.round(s.interval*s.ef);
         s.ef=Math.max(1.3, s.ef+(0.1-(5-quality)*(0.08+(5-quality)*0.02))); }
  s.due=new Date(Date.now()+s.interval*86400000).toISOString();
  st[cardId]=s; saveReviewState(c.slug, st); revealAnswer=false; render();
}
function glossaryHTML(c){
  const terms=(c.glossary||[]).slice().sort((a,b)=>a.term.localeCompare(b.term, c.language||"en"));
  if(!terms.length) return '<div class="card"><h1 class="course-h">Glossary</h1><p class="course-meta">This course has no glossary.</p></div>';
  return '<div class="card"><h1 class="course-h">Glossary</h1><p class="course-meta">'+terms.length+' key term'+(terms.length>1?"s":"")+' in this course</p><dl class="glossary">'+
    terms.map(g=>'<dt>'+esc(g.term)+'</dt><dd>'+esc(g.definition)+'</dd>').join("")+'</dl></div>';
}
function ankiText(c){
  const flat=s=>String(s||"").replace(/\s+/g," ").trim();
  return ["#separator:tab","#html:false","#deck:"+flat(c.title)]
    .concat(reviewCards(c).map(k=>flat(k.front)+"\t"+flat(k.back))).join("\n")+"\n";
}
function downloadAnki(){
  const c=cur(); const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([ankiText(c)],{type:"text/plain"}));
  a.download=c.slug+"-anki.txt"; document.body.appendChild(a); a.click(); a.remove();
}
function reviewHTML(c){
  if(!reviewCards(c).length) return reviewBodyHTML(c);
  return reviewBodyHTML(c)+'<div class="card rev-export"><button class="btn" onclick="downloadAnki()">Export to Anki</button> <span class="course-meta">Downloads every card as a text file. In Anki choose File, then Import.</span></div>';
}
function reviewBodyHTML(c){
  const due=dueCards(c); const total=reviewCards(c).length;
  if(!total) return '<div class="card"><h1 class="course-h">Review</h1><p class="course-meta">No review cards for this course yet.</p></div>';
  if(!due.length) return '<div class="card"><h1 class="course-h">Review</h1>'+
    '<p class="course-meta">You\'re all caught up. Come back later — cards return on a spaced schedule.</p>'+
    '<div class="rev-done">'+IC.check+' Nothing due right now</div></div>';
  const card=due[0]; const idx=total-due.length+1;
  let body='<div class="card"><div class="crumb">Review · '+card.src+' · '+due.length+' due</div>'+
    '<div class="rev-card"><div class="rev-q">'+esc(card.front)+'</div>';
  if(!revealAnswer){
    body+='<button class="btn btn-dark rev-reveal" onclick="revealAnswer=true;render()">Show answer</button>';
  } else {
    body+='<div class="rev-a">'+esc(card.back)+'</div>'+
      '<div class="rev-rate"><button class="btn rev-again" onclick="rateCard(\''+card.id+'\',1)">Again</button>'+
      '<button class="btn" onclick="rateCard(\''+card.id+'\',3)">Hard</button>'+
      '<button class="btn" onclick="rateCard(\''+card.id+'\',4)">Good</button>'+
      '<button class="btn rev-easy" onclick="rateCard(\''+card.id+'\',5)">Easy</button></div>';
  }
  return body+'</div></div>';
}

/* ---------- project workspace (definition of done, repo) ---------- */
function dodHTML(c,pr){
  const items=dodItems(pr); const w=projWork(c.slug)[pr.id]||{}; const checks=w.done||[];
  const n=checks.filter(Boolean).length;
  let rows=items.map((it,k)=>'<label class="dod"><input type="checkbox" '+(checks[k]?"checked":"")+' onchange="toggleDoD(\''+pr.id+'\','+k+')"><span>'+esc(it)+'</span></label>').join("");
  const doneBadge = projDone(c,pr) ? '<span class="dod-done">'+IC.check+' Done</span>' : '<span class="dod-prog">'+n+'/'+items.length+'</span>';
  return '<h2 class="psec">Your workspace '+doneBadge+'</h2>'+
    '<p class="ptext" style="margin-bottom:10px">Tick items as you finish — your progress is saved on this device.</p>'+
    '<div class="dod-list">'+rows+'</div>'+
    '<input class="repo-input" type="url" placeholder="Paste your repo or demo URL…" value="'+esc(w.repo||"")+'" oninput="setRepo(\''+pr.id+'\',this.value)">';
}
function projWork(slug){ try{ return JSON.parse(localStorage.getItem("course-projwork:"+slug)||"{}"); }catch{ return {}; } }
function saveProjWork(slug,w){ try{ localStorage.setItem("course-projwork:"+slug, JSON.stringify(w)); }catch{} }
function dodItems(pr){ return (pr.definitionOfDone && pr.definitionOfDone.length) ? pr.definitionOfDone : pr.requirements; }
function projDone(c,pr){ const w=projWork(c.slug)[pr.id]||{}; const items=dodItems(pr); const checks=w.done||[]; return items.length>0 && items.every((_,k)=>checks[k]); }
function toggleDoD(pid,idx){ const c=cur(); const w=projWork(c.slug); const e=w[pid]||{done:[]}; e.done=e.done||[]; e.done[idx]=!e.done[idx]; w[pid]=e; saveProjWork(c.slug,w); render(); }
function setRepo(pid,val){ const c=cur(); const w=projWork(c.slug); const e=w[pid]||{done:[]}; e.repo=val; w[pid]=e; saveProjWork(c.slug,w); }

/* ---------- completion certificate ---------- */
function courseStats(c){
  const lessons=totalLessons(c), doneL=getDone(c.slug).size;
  const projects=(c.projects||[]).length; const doneP=(c.projects||[]).filter(p=>projDone(c,p)).length;
  return { lessons, doneL, projects, doneP, complete: lessons>0 && doneL>=lessons && projects>0 && doneP>=projects };
}
function downloadCert(){
  const svg=document.getElementById("certSvg"); if(!svg) return;
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(svg);
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml"}));
  a.download=cur().slug+"-certificate.svg"; document.body.appendChild(a); a.click(); a.remove();
}
function printCert(){
  const svg=document.getElementById("certSvg"); if(!svg) return;
  const xml=new XMLSerializer().serializeToString(svg);
  const c=cur(); const title=(c&&c.title)||"Certificate";
  const ifr=document.createElement("iframe");
  ifr.setAttribute("aria-hidden","true");
  ifr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(ifr);
  const doc=ifr.contentWindow.document;
  doc.open();
  doc.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title>'+
    '<style>html,body{margin:0}body{display:flex;align-items:center;justify-content:center}'+
    'svg{width:96%;height:auto}@page{size:landscape;margin:0}</style></head><body>'+xml+'</body></html>');
  doc.close();
  let printed=false;
  const go=()=>{ if(printed)return; printed=true; try{ ifr.contentWindow.focus(); ifr.contentWindow.print(); }catch(e){} setTimeout(()=>ifr.remove(), 1500); };
  ifr.onload=go; setTimeout(go, 400);
}
function setCertName(){ const n=prompt("Name to print on the certificate:", localStorage.getItem("course-cert-name")||""); if(n!=null){ localStorage.setItem("course-cert-name", n); render(); } }
function certificateHTML(c){
  const st=courseStats(c);
  const name=localStorage.getItem("course-cert-name")||"Your Name";
  const date=new Date().toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"});
  const cert=
    '<svg id="certSvg" viewBox="0 0 820 580" xmlns="http://www.w3.org/2000/svg" font-family="Georgia, \'Times New Roman\', serif">'+
    '<rect x="0" y="0" width="820" height="580" fill="#FFFFFF"/>'+
    '<rect x="16" y="16" width="788" height="548" fill="none" stroke="#18181B" stroke-width="2"/>'+
    '<rect x="26" y="26" width="768" height="528" fill="none" stroke="#FACC15" stroke-width="6"/>'+
    '<text x="410" y="116" text-anchor="middle" font-size="15" letter-spacing="4" fill="#71717A">CERTIFICATE OF COMPLETION</text>'+
    '<text x="410" y="168" text-anchor="middle" font-size="20" fill="#52525B" font-style="italic">This certifies that</text>'+
    '<text x="410" y="232" text-anchor="middle" font-size="46" font-weight="bold" fill="#18181B">'+esc(name)+'</text>'+
    '<line x1="210" y1="252" x2="610" y2="252" stroke="#E4E4E7" stroke-width="1"/>'+
    '<text x="410" y="296" text-anchor="middle" font-size="20" fill="#52525B" font-style="italic">has successfully completed</text>'+
    '<text x="410" y="344" text-anchor="middle" font-size="28" font-weight="bold" fill="#18181B">'+esc(c.title)+'</text>'+
    '<text x="410" y="392" text-anchor="middle" font-size="15" fill="#71717A">'+st.lessons+' lessons · '+st.projects+' projects · '+c.modules.length+' modules</text>'+
    '<text x="410" y="470" text-anchor="middle" font-size="15" fill="#52525B">'+esc(date)+'</text>'+
    '<text x="410" y="516" text-anchor="middle" font-size="13" letter-spacing="2" fill="#A1A1AA">BUILT WITH COURSE-BUILDER</text>'+
    '</svg>';
  let note;
  if(st.complete) note='<p class="course-meta">Congratulations — you\'ve finished every lesson and project.</p>';
  else note='<p class="course-meta">In progress: '+st.doneL+'/'+st.lessons+' lessons, '+st.doneP+'/'+st.projects+' projects done. You can still preview and download your certificate.</p>';
  return '<div class="card"><h1 class="course-h">Certificate</h1>'+note+
    '<div class="cert-wrap'+(st.complete?" complete":"")+'">'+cert+'</div>'+
    '<div class="cert-actions">'+
      '<button class="btn" onclick="setCertName()">Set name</button>'+
      '<button class="btn btn-dark" onclick="downloadCert()">'+IC.award+' Download (SVG)</button>'+
      '<button class="btn" onclick="printCert()">Print / Save PDF</button>'+
    '</div></div>';
}

/* ---------- notes & highlights ---------- */
function noteStore(slug){ try{ return JSON.parse(localStorage.getItem("course-notes:"+slug)||"{}"); }catch{ return {}; } }
function saveNoteStore(slug,s){ try{ localStorage.setItem("course-notes:"+slug, JSON.stringify(s)); }catch{} }
function noteCount(c){ const s=noteStore(c.slug); return Object.values(s).reduce((n,a)=>n+(a?a.length:0),0); }
function cardStore(slug){ try{ return JSON.parse(localStorage.getItem("course-cards:"+slug)||"[]"); }catch{ return []; } }
function saveCardStore(slug,a){ try{ localStorage.setItem("course-cards:"+slug, JSON.stringify(a)); }catch{} }

function rerender(){ const y=window.scrollY; render(); window.scrollTo(0,y); }

function onLessonSelect(){
  if(view.name!=="lesson") return;
  const sel=window.getSelection(); const art=document.querySelector("article.read");
  if(!sel || sel.isCollapsed || !art){ hideSelBar(); return; }
  const txt=sel.toString().replace(/\s+/g," ").trim();
  const anchor=sel.anchorNode;
  const inArt = anchor && art.contains(anchor.nodeType===3?anchor.parentNode:anchor);
  if(!txt || txt.length<2 || !inArt){ hideSelBar(); return; }
  pendingSel={ text:txt };
  showSelBar(sel.getRangeAt(0).getBoundingClientRect());
}
function selBar(){
  let tb=document.getElementById("selbar");
  if(!tb){
    tb=document.createElement("div"); tb.id="selbar"; tb.className="selbar";
    tb.innerHTML='<button onclick="addNote(false)">'+IC.spark+' Highlight</button>'+
      '<button onclick="addNote(true)">Note</button>'+
      '<button onclick="addCardFromSel()">'+IC.brain+' Card</button>';
    document.body.appendChild(tb);
  }
  return tb;
}
function showSelBar(rect){
  const tb=selBar(); tb.style.display="flex";
  const top=Math.max(8, rect.top+window.scrollY-44), left=Math.max(8, rect.left+window.scrollX);
  tb.style.top=top+"px"; tb.style.left=left+"px";
}
function hideSelBar(){ const tb=document.getElementById("selbar"); if(tb) tb.style.display="none"; }
function addNote(withNote){
  if(!pendingSel) return;
  const c=cur(), lid=view.lid, store=noteStore(c.slug); const arr=store[lid]||(store[lid]=[]);
  let note=""; if(withNote){ note=(prompt('Note for: "'+pendingSel.text.slice(0,60)+(pendingSel.text.length>60?"…":"")+'"',"")||"").trim(); }
  arr.push({ id:"n"+Date.now(), text:pendingSel.text, note:note, ts:Date.now() });
  saveNoteStore(c.slug, store); pendingSel=null;
  hideSelBar(); window.getSelection().removeAllRanges(); rerender();
}
function addCardFromSel(){
  if(!pendingSel) return;
  const c=cur(), l=findLesson(c,view.mid,view.lid);
  const front=(prompt("Front of card (question/cue):", "From "+l.title)||"").trim();
  if(front===""){ hideSelBar(); return; }
  const cards=cardStore(c.slug); cards.push({ id:"c"+Date.now(), front:front, back:pendingSel.text, src:l.title });
  saveCardStore(c.slug, cards); pendingSel=null;
  hideSelBar(); window.getSelection().removeAllRanges(); toast("Added to Review");
}
function openNoteEditor(hid){
  const c=cur(), lid=view.lid, store=noteStore(c.slug), arr=store[lid]||[];
  const h=arr.find(x=>x.id===hid); if(!h) return;
  const res=prompt('Edit note (blank keeps highlight only). Type "delete" to remove the highlight.', h.note||"");
  if(res===null) return;
  if(res.trim().toLowerCase()==="delete"){ store[lid]=arr.filter(x=>x.id!==hid); }
  else { h.note=res.trim(); }
  saveNoteStore(c.slug, store); rerender();
}
function deleteNote(lid,hid){
  const c=cur(), store=noteStore(c.slug); store[lid]=(store[lid]||[]).filter(x=>x.id!==hid);
  saveNoteStore(c.slug, store); rerender();
}
function applyHighlights(art){
  const c=cur(), lid=view.lid, hs=(noteStore(c.slug)[lid]||[]);
  hs.forEach(h => {
    const walker=document.createTreeWalker(art, NodeFilter.SHOW_TEXT, null);
    let node;
    while(node=walker.nextNode()){
      if(node.parentElement.closest("mark.hl")) continue;
      const idx=node.nodeValue.indexOf(h.text);
      if(idx>=0){
        try{
          const range=document.createRange();
          range.setStart(node, idx); range.setEnd(node, idx+h.text.length);
          const mark=document.createElement("mark");
          mark.className="hl"+(h.note?" has-note":""); mark.dataset.hid=h.id;
          if(h.note) mark.title=h.note;
          mark.addEventListener("click", e => { e.stopPropagation(); openNoteEditor(h.id); });
          range.surroundContents(mark);
        }catch(e){ /* selection spanned formatting; shown in the digest instead */ }
        break;
      }
    }
  });
}
function notesHTML(c){
  const store=noteStore(c.slug);
  const rows=[];
  c.modules.forEach(m => m.lessons.forEach(l => {
    (store[l.id]||[]).forEach(h => rows.push({ mid:m.id, l, h }));
  }));
  let out='<div class="card"><h1 class="course-h">My notes</h1>';
  if(!rows.length) return out+'<p class="course-meta">Select any text while reading a lesson to highlight it or attach a note. They\'ll collect here.</p></div>';
  out+='<p class="course-meta">'+rows.length+' highlight'+(rows.length>1?"s":"")+' across this course</p><div class="note-list">';
  rows.forEach(r => {
    out+='<div class="note-item">'+
      '<button class="note-del" title="Delete" onclick="deleteNote(\''+r.l.id+'\',\''+r.h.id+'\')">×</button>'+
      '<button class="note-jump" onclick="openLesson(\''+r.mid+'\',\''+r.l.id+'\')">'+esc(r.l.title)+' '+IC.arrow+'</button>'+
      '<blockquote class="note-quote">'+esc(r.h.text)+'</blockquote>'+
      (r.h.note?'<p class="note-text">'+esc(r.h.note)+'</p>':"")+
    '</div>';
  });
  return out+'</div></div>';
}

/* ---------- learning dashboard ---------- */
function todayKey(){ return new Date().toISOString().slice(0,10); }
function activitySet(){ try{ return new Set(JSON.parse(localStorage.getItem("cb-activity")||"[]")); }catch{ return new Set(); } }
function recordActivity(){ try{ const s=activitySet(); const t=todayKey(); if(!s.has(t)){ s.add(t); localStorage.setItem("cb-activity", JSON.stringify([...s])); } }catch{} }
function currentStreak(){
  const s=activitySet(); if(!s.size) return 0;
  let streak=0; const d=new Date();
  // allow the streak to count even if today isn't logged yet (start from yesterday)
  if(!s.has(todayKey())) d.setDate(d.getDate()-1);
  for(;;){ const k=d.toISOString().slice(0,10); if(s.has(k)){ streak++; d.setDate(d.getDate()-1); } else break; }
  return streak;
}
function quizStore(slug){ try{ return JSON.parse(localStorage.getItem("course-quiz:"+slug)||"{}"); }catch{ return {}; } }
function recordQuiz(slug, qid, correct, total){
  try{ const s=quizStore(slug); const prev=s[qid];
    if(!prev || correct/total >= prev.correct/prev.total){ s[qid]={correct,total,ts:Date.now()}; localStorage.setItem("course-quiz:"+slug, JSON.stringify(s)); }
  }catch{}
}
function quizAccuracy(c){
  const s=quizStore(c.slug); let cor=0,tot=0; Object.values(s).forEach(r=>{cor+=r.correct;tot+=r.total;});
  return { taken:Object.keys(s).length, totalQuizzes:c.modules.length, correct:cor, total:tot, pct: tot?Math.round(cor/tot*100):null };
}
function cardsMastered(c){
  const st=reviewState(c.slug); const ids=new Set(reviewCards(c).map(x=>x.id));
  let n=0; ids.forEach(id=>{ const s=st[id]; if(s && s.reps>=2) n++; }); return n;
}
function pctStr(a,b){ return b? Math.round(a/b*100)+"% done" : "—"; }
function estimateFinish(c){
  const st=courseStats(c); const remaining=st.lessons-st.doneL;
  if(remaining<=0) return "Complete";
  const active=activitySet().size;
  if(st.doneL<1 || active<1) return "—";
  const perDay = st.doneL/active; if(perDay<=0) return "—";
  const days=Math.ceil(remaining/perDay);
  const d=new Date(); d.setDate(d.getDate()+days);
  return d.toLocaleDateString(undefined,{month:"short",day:"numeric"});
}
function dashboardHTML(){
  const courses=allCourses();
  // aggregate
  let lessonsDone=0, lessonsTotal=0, projShipped=0, projTotal=0, cardsDue=0, mastered=0, highlights=0, started=0, completed=0;
  courses.forEach(c => {
    const st=courseStats(c);
    lessonsDone+=st.doneL; lessonsTotal+=st.lessons; projShipped+=st.doneP; projTotal+=st.projects;
    cardsDue+=dueCards(c).length; mastered+=cardsMastered(c); highlights+=noteCount(c);
    if(st.doneL>0 || st.doneP>0) started++;
    if(st.complete) completed++;
  });
  const streak=currentStreak();
  const tile=(big,label,sub)=>'<div class="dash-tile"><div class="dash-big">'+big+'</div><div class="dash-label">'+label+'</div>'+(sub?'<div class="dash-sub">'+sub+'</div>':"")+'</div>';
  let h=shellOpen("dashboard")+'<main><div class="dash">'+
    '<h1 class="page-h">Dashboard</h1>'+
    '<p class="gen-sub" style="text-align:left;margin:0 0 22px">Your progress across every course — all kept on this device.</p>'+
    '<div class="dash-tiles">'+
      tile((streak||0)+(streak===1?" day":" days"), "Current streak", streak?"Keep it going":"Learn today to start")+
      tile(lessonsDone+" / "+lessonsTotal, "Lessons completed", pctStr(lessonsDone,lessonsTotal))+
      tile(projShipped+" / "+projTotal, "Projects shipped", pctStr(projShipped,projTotal))+
      tile(String(mastered), "Cards mastered", cardsDue?(cardsDue+" due now"):"none due")+
      tile(String(highlights), "Highlights", started+" course"+(started===1?"":"s")+" started")+
    '</div>';
  if(!courses.length){ return h+'<p class="course-meta" style="margin-top:18px">No courses yet — generate one to see your stats here.</p></div></main></div></div>'; }
  h+='<h2 class="psec" style="margin-top:30px">By course</h2><div class="dash-rows">';
  courses.forEach(c => {
    const st=courseStats(c); const lp=st.lessons?Math.round(st.doneL/st.lessons*100):0;
    const acc=quizAccuracy(c);
    h+='<button class="dash-row" onclick="openCourse(\''+c.slug+'\')">'+
      '<div class="dash-row-top"><span class="dash-row-title">'+esc(c.title)+'</span><span class="dash-row-pct">'+lp+'%</span></div>'+
      '<div class="dash-bar"><div class="dash-bar-fill" style="width:'+lp+'%"></div></div>'+
      '<div class="dash-row-meta">'+
        st.doneL+'/'+st.lessons+' lessons · '+st.doneP+'/'+st.projects+' projects · '+
        cardsMastered(c)+' cards mastered'+(acc.pct!=null?(' · '+acc.pct+'% quiz acc'):'')+
        ' · finish '+estimateFinish(c)+
      '</div></button>';
  });
  return h+'</div></div></main></div></div>';
}

const RTL_LANGS=["ar","he","fa","ur","ps","sd","yi","dv","ckb","ug"];
function render(){
  const app=document.getElementById("app");
  recordActivity();
  syncHash();
  if(view.name==="library"){ app.innerHTML=libraryHTML(); afterRender(); return; }
  if(view.name==="generate"){ app.innerHTML=generateHTML(); afterRender(); return; }
  if(view.name==="dashboard"){ app.innerHTML=dashboardHTML(); afterRender(); return; }
  const c=cur();
  if(!c){ view={name:"library"}; syncHash(); app.innerHTML=libraryHTML(); afterRender(); return; }
  let main;
  if(view.name==="lesson") main=lessonHTML(c);
  else if(view.name==="quiz") main=quizShellHTML(c);
  else if(view.name==="map") main=mapHTML(c);
  else if(view.name==="projects") main=projectsHTML(c);
  else if(view.name==="project") main=projectHTML(c);
  else if(view.name==="review") main=reviewHTML(c);
  else if(view.name==="certificate") main=certificateHTML(c);
  else if(view.name==="notes") main=notesHTML(c);
  else if(view.name==="glossary") main=glossaryHTML(c);
  else main=outlineHTML(c);
  const lang=c.language||"en";
  const dir=RTL_LANGS.indexOf(lang.toLowerCase().split("-")[0])>=0?"rtl":"ltr";
  const mainTag='<main lang="'+esc(lang)+'" dir="'+dir+'"';
  app.innerHTML = view.name==="outline" ? courseTopbar(c)+mainTag+' class="landing">'+main+'</main>'
    : courseTopbar(c)+'<div class="layout">'+courseSidebar(c)+mainTag+'>'+main+'</main></div>';
  const curSub=document.querySelector(".sub-lesson.current"); if(curSub) curSub.scrollIntoView({block:"nearest"});
  if(view.name==="quiz") mountQuiz(c);
  if(view.name==="lesson") enhanceLesson();
  afterRender();
}
function afterRender(){
  if(view.name!=="library") return;
  const dz=document.getElementById("dropzone");
  if(!dz) return;
  ["dragenter","dragover"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("drag"); }));
  ["dragleave","drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("drag"); }));
  dz.addEventListener("drop", e => { if(e.dataTransfer && e.dataTransfer.files.length) onUploadFiles(e.dataTransfer.files); });
}

document.addEventListener("mouseup", () => setTimeout(onLessonSelect, 0));
document.addEventListener("mousedown", e => {
  const tb=document.getElementById("selbar");
  if(tb && tb.style.display!=="none" && !tb.contains(e.target)) hideSelBar();
});
document.addEventListener("scroll", hideSelBar, true);

// Boot from the URL so deep links and refreshes land on the right view.
(function boot(){
  const v=viewFromHash();
  view=v;
  if(v.name==="lesson"||v.name==="quiz") expandModule(v.slug, v.mid);
  else if(v.name==="outline") seedExpanded(v.slug);
  render();
})();
