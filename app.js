(() => {
  const cfg = window.AURA_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const ready = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("YOUR_") && !cfg.supabaseAnonKey.includes("YOUR_");
  let db = null;
  let currentUser = null;
  let studentsCache = [];
  let coursesCache = [];
  const money = (v) => "LKR " + Number(v || 0).toLocaleString("en-LK", {minimumFractionDigits:2, maximumFractionDigits:2});
  const escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const dateText = (v) => v ? new Date(v + "T00:00:00").toLocaleDateString("en-GB") : "—";
  function toast(msg, bad=false) { const el=$("toast"); el.textContent=msg; el.style.background=bad?"#a9324b":"#17213b"; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),3200); }
  function showLoginError(msg) { $("login-error").textContent=msg || ""; }
  function configMessage() { $("login-error").textContent="Setup required: add your Supabase Project URL and anon public key in config.js."; }
  function showView(view) {
    document.querySelectorAll(".view").forEach(x=>x.classList.add("hidden"));
    $("view-"+view)?.classList.remove("hidden");
    document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
    const titles={dashboard:"Dashboard",students:"Students",courses:"Courses",batches:"Batches",enrollments:"Enrollments",attendance:"Attendance",assessments:"Exams & Results",sessions:"Class Sessions",results:"Assessment Results",materials:"Learning Materials",invoices:"Invoices",payments:"Payments & Receipts",expenses:"Expenses",accounts:"Accounts",certificates:"Certificates",staff:"Staff",inventory:"Inventory",inquiries:"Inquiries",reports:"Reports",settings:"Settings"};
    $("page-title").textContent=titles[view]||"Dashboard";
    document.body.classList.remove("menu-open");
    if(view==="students") loadStudents();
    if(view==="courses") loadCourses();
    if(view==="batches") loadBatches();
    if(!["dashboard","students","courses","batches"].includes(view) && window.AuraModules) window.AuraModules.load(view);
  }
  async function verifyAdmin(user) {
    const {data,error}=await db.from("admin_users").select("display_name").eq("user_id",user.id).maybeSingle();
    if(error) throw error;
    if(!data) { await db.auth.signOut(); throw new Error("This account is not on the Aura Academy admin access list."); }
    $("admin-name").textContent=data.display_name || user.email || "Administrator";
    currentUser=user;
  }
  async function enterApp(user) {
    await verifyAdmin(user);
    window.AURA_DB = db;
    $("login-screen").classList.add("hidden");
    $("app-shell").classList.remove("hidden");
    $("today-date").textContent=new Date().toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
    if(window.showAuraWelcome) window.showAuraWelcome($("admin-name").textContent);
    await loadDashboard();
  }
  async function loadDashboard() {
    const jobs=[
      db.from("students").select("id",{count:"exact",head:true}),
      db.from("courses").select("id",{count:"exact",head:true}).eq("is_active",true),
      db.from("batches").select("id",{count:"exact",head:true}).in("status",["open","ongoing"]),
      db.from("registration_applications").select("id",{count:"exact",head:true}).in("status",["pending","reviewing"])
    ];
    const results=await Promise.all(jobs);
    results.forEach((r,i)=>{if(r.error) throw r.error;});
    $("stat-students").textContent=results[0].count??0;
    $("stat-courses").textContent=results[1].count??0;
    $("stat-batches").textContent=results[2].count??0;
    $("stat-applications").textContent=results[3].count??0;
    const {data,error}=await db.from("students").select("student_no,full_name,phone,status,registration_date").order("created_at",{ascending:false}).limit(6);
    if(error) throw error;
    $("recent-students").innerHTML=data.length?studentTable(data,false):'<div class="empty-state">No student records yet. Add your first student from Students.</div>';
  }
  function studentTable(rows,actions=true) {
    return '<table><thead><tr><th>STUDENT</th><th>PHONE</th><th>REGISTERED</th><th>STATUS</th>'+(actions?'<th>ACTION</th>':'')+'</tr></thead><tbody>'+rows.map(s=>'<tr><td><strong>'+escapeHtml(s.full_name)+'</strong><br><span class="muted">'+escapeHtml(s.student_no)+'</span></td><td>'+escapeHtml(s.phone)+'</td><td>'+dateText(s.registration_date)+'</td><td><span class="status '+escapeHtml(s.status)+'">'+escapeHtml(s.status)+'</span></td>'+(actions?'<td><button class="text-btn edit-student" data-id="'+escapeHtml(s.id)+'">Edit</button></td>':'')+'</tr>').join("")+'</tbody></table>';
  }
  async function loadStudents() {
    const {data,error}=await db.from("students").select("id,student_no,full_name,phone,email,nic,date_of_birth,address,status,notes,registration_date,created_at").order("created_at",{ascending:false});
    if(error) throw error;
    studentsCache=data||[];
    renderStudents();
  }
  function renderStudents() {
    const q=$("student-search").value.trim().toLowerCase();
    const rows=studentsCache.filter(s=>[s.student_no,s.full_name,s.phone,s.email].some(v=>String(v||"").toLowerCase().includes(q)));
    $("student-count").textContent=rows.length+" records";
    $("students-table").innerHTML=rows.length?studentTable(rows,true):'<div class="empty-state">No matching students found.</div>';
    document.querySelectorAll(".edit-student").forEach(b=>b.addEventListener("click",()=>editStudent(b.dataset.id)));
  }
  function openStudentForm(s=null) {
    $("student-form").reset(); $("student-id").value=s?.id||"";
    $("student-form-title").textContent=s?"Edit student":"Add student";
    $("student-no").value=s?.student_no||"Generated automatically when saved";
    $("student-name").value=s?.full_name||"";
    $("student-phone").value=s?.phone||"";
    $("student-email").value=s?.email||"";
    $("student-nic").value=s?.nic||"";
    $("student-dob").value=s?.date_of_birth||"";
    $("student-address").value=s?.address||"";
    $("student-status").value=s?.status||"active";
    $("student-notes").value=s?.notes||"";
    $("student-form-panel").classList.remove("hidden");
    $("student-form-panel").scrollIntoView({behavior:"smooth",block:"center"});
  }
  function editStudent(id){const s=studentsCache.find(x=>x.id===id);if(s)openStudentForm(s);}
  async function saveStudent(e) {
    e.preventDefault();
    const id=$("student-id").value;
    const row={full_name:$("student-name").value.trim(),phone:$("student-phone").value.trim(),email:$("student-email").value.trim()||null,nic:$("student-nic").value.trim()||null,date_of_birth:$("student-dob").value||null,address:$("student-address").value.trim()||null,status:$("student-status").value,notes:$("student-notes").value.trim()||null};
    let q=id?db.from("students").update(row).eq("id",id):db.from("students").insert(row).select("student_no").single();
    const {data,error}=await q;
    if(error) throw error;
    $("student-form-panel").classList.add("hidden"); toast(id?"Student updated":"Student created. ID: "+data.student_no); await loadStudents(); await loadDashboard();
  }
  async function loadCourses() {
    const {data,error}=await db.from("courses").select("*").order("created_at",{ascending:false});
    if(error) throw error;
    coursesCache=data||[];
    $("courses-list").innerHTML=coursesCache.length?coursesCache.map(c=>'<article class="course-card"><div class="course-symbol">▤</div><h3>'+escapeHtml(c.course_name)+'</h3><p>'+escapeHtml(c.description||"No course description added yet.")+'</p><div class="course-meta"><span>'+escapeHtml(c.course_code||"NO CODE")+'</span><span>'+money(c.default_course_fee)+'</span></div><div class="course-meta"><span class="status '+(c.is_active?"":"inactive")+'">'+(c.is_active?"Active":"Inactive")+'</span><span>'+(c.is_published?"Published":"Private")+'</span></div></article>').join(""):'<div class="panel empty-state">No courses found. Add your first course.</div>';
    $("batch-course").innerHTML=coursesCache.filter(c=>c.is_active).map(c=>'<option value="'+c.id+'">'+escapeHtml(c.course_name)+'</option>').join("");
  }
  async function saveCourse(e) {
    e.preventDefault();
    const row={course_code:$("course-code").value.trim()||null,course_name:$("course-name").value.trim(),description:$("course-description").value.trim()||null,duration_type:"flexible",registration_fee:Number($("course-reg-fee").value||0),default_course_fee:Number($("course-fee").value||0),is_published:$("course-published").checked,is_active:$("course-active").checked};
    const {error}=await db.from("courses").insert(row); if(error) throw error;
    $("course-form-panel").classList.add("hidden"); $("course-form").reset(); toast("Course created"); await loadCourses(); await loadDashboard();
  }
  async function loadBatches() {
    const {data,error}=await db.from("batches").select("id,batch_code,batch_name,start_date,end_date,class_mode,venue,capacity,status,courses(course_name)").order("created_at",{ascending:false});
    if(error) throw error;
    $("batches-list").innerHTML=data.length?'<table><thead><tr><th>BATCH</th><th>COURSE</th><th>MODE</th><th>START DATE</th><th>CAPACITY</th><th>STATUS</th></tr></thead><tbody>'+data.map(b=>'<tr><td><strong>'+escapeHtml(b.batch_name)+'</strong><br><span class="muted">'+escapeHtml(b.batch_code||"")+'</span></td><td>'+escapeHtml(b.courses?.course_name||"—")+'</td><td>'+escapeHtml(b.class_mode)+'</td><td>'+dateText(b.start_date)+'</td><td>'+escapeHtml(b.capacity??"—")+'</td><td><span class="status '+escapeHtml(b.status)+'">'+escapeHtml(b.status)+'</span></td></tr>').join("")+'</tbody></table>':'<div class="empty-state">No batches created yet.</div>';
  }
  async function saveBatch(e) {
    e.preventDefault();
    const row={course_id:$("batch-course").value,batch_code:$("batch-code").value.trim()||null,batch_name:$("batch-name").value.trim(),class_mode:$("batch-mode").value,start_date:$("batch-start").value||null,end_date:$("batch-end").value||null,venue:$("batch-venue").value.trim()||null,capacity:$("batch-capacity").value?Number($("batch-capacity").value):null,status:$("batch-status").value};
    const {error}=await db.from("batches").insert(row); if(error) throw error;
    $("batch-form-panel").classList.add("hidden"); $("batch-form").reset(); toast("Batch created"); await loadBatches(); await loadDashboard();
  }
  async function safe(task){try{await task();}catch(e){console.error(e);toast(e.message||"Something went wrong",true);}}
  function bind() {
    $("year").textContent=new Date().getFullYear();
    $("login-form").addEventListener("submit",async e=>{e.preventDefault();showLoginError("");if(!ready){configMessage();return;}const btn=e.submitter;btn.disabled=true;btn.textContent="Signing in…";try{const {data,error}=await db.auth.signInWithPassword({email:$("login-email").value.trim(),password:$("login-password").value});if(error)throw error;await enterApp(data.user);}catch(err){showLoginError(err.message);}finally{btn.disabled=false;btn.innerHTML='Sign in <span>→</span>'; }});
    $("logout-btn").addEventListener("click",()=>safe(async()=>{await db.auth.signOut();currentUser=null;$("app-shell").classList.add("hidden");$("login-screen").classList.remove("hidden");}));
    document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>safe(()=>showView(b.dataset.view))));
    document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
    $("menu-btn").addEventListener("click",()=>document.body.classList.toggle("menu-open"));
    $("student-search").addEventListener("input",renderStudents);
    $("student-form").addEventListener("submit",e=>safe(()=>saveStudent(e)));
    $("add-student-open").addEventListener("click",()=>openStudentForm());
    ["student-form-close","student-cancel"].forEach(id=>$(id).addEventListener("click",()=>$("student-form-panel").classList.add("hidden")));
    $("course-form").addEventListener("submit",e=>safe(()=>saveCourse(e)));
    $("add-course-open").addEventListener("click",()=>{$("course-form").reset();$("course-form-panel").classList.remove("hidden");});
    ["course-form-close","course-cancel"].forEach(id=>$(id).addEventListener("click",()=>$("course-form-panel").classList.add("hidden")));
    $("batch-form").addEventListener("submit",e=>safe(()=>saveBatch(e)));
    $("add-batch-open").addEventListener("click",()=>safe(async()=>{await loadCourses();if(!coursesCache.some(c=>c.is_active)){toast("Create an active course first.",true);return;}$("batch-form").reset();$("batch-form-panel").classList.remove("hidden");}));
    ["batch-form-close","batch-cancel"].forEach(id=>$(id).addEventListener("click",()=>$("batch-form-panel").classList.add("hidden")));
  }
  async function init() {
    bind();
    if(!ready){$("login-error").textContent="Connect Supabase: open config.js and add the Project URL and anon public key.";return;}
    if(!window.supabase){showLoginError("Supabase library could not load. Check your internet connection.");return;}
    db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data:{session}}=await db.auth.getSession();
    if(session?.user){await safe(()=>enterApp(session.user));}
    db.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){$("app-shell").classList.add("hidden");$("login-screen").classList.remove("hidden");}});
  }
  document.addEventListener("DOMContentLoaded",init);
})();