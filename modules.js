(() => {
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money = v => "LKR " + Number(v||0).toLocaleString("en-LK",{minimumFractionDigits:2,maximumFractionDigits:2});
  const date = v => v ? new Date(v+"T00:00:00").toLocaleDateString("en-GB") : "—";
  const today = () => new Date().toISOString().slice(0,10);
  const cfg = {
    enrollments:{title:"Enrollments",table:"enrollments",select:"id,enrollment_no,enrollment_date,agreed_fee,discount_amount,final_fee,status,students(full_name,student_no),courses(course_name),batches(batch_name)",cols:[["enrollment_no","Enrollment"],["students.full_name","Student"],["courses.course_name","Course"],["batches.batch_name","Batch"],["final_fee","Fee"],["status","Status"]],hint:"Register an existing student into a course and batch.",fields:[["student_id","Student","students","id","full_name"],["course_id","Course","courses","id","course_name"],["batch_id","Batch (optional)","batches","id","batch_name"],["enrollment_no","Enrollment number","text"],["enrollment_date","Enrollment date","date"],["agreed_fee","Agreed fee (LKR)","number"],["discount_amount","Discount (LKR)","number"],["status","Status","select",["pending","active","completed","dropped","cancelled"]]]},
    attendance:{title:"Attendance",table:"attendance",select:"id,attendance_status,remarks,marked_at,enrollments(enrollment_no,students(full_name)),class_sessions(session_title,session_date)",cols:[["class_sessions.session_date","Date"],["class_sessions.session_title","Class"],["enrollments.students.full_name","Student"],["enrollments.enrollment_no","Enrollment"],["attendance_status","Status"],["remarks","Remarks"]],hint:"Create a class session first under this module, then record student attendance.",fields:[["class_session_id","Class session","class_sessions","id","session_title"],["enrollment_id","Enrollment","enrollments","id","enrollment_no"],["attendance_status","Attendance","select",["present","absent","late","excused"]],["remarks","Remarks","text"]]},
    assessments:{title:"Exams & Results",table:"assessments",select:"id,title,assessment_type,max_marks,assessment_date,batches(batch_name)",cols:[["title","Assessment"],["batches.batch_name","Batch"],["assessment_type","Type"],["max_marks","Max marks"],["assessment_date","Date"]],hint:"Create an exam or assessment here. Results can be added after the assessment is created.",fields:[["batch_id","Batch","batches","id","batch_name"],["title","Assessment title","text"],["assessment_type","Type","select",["practical","written","project","other"]],["max_marks","Maximum marks","number"],["assessment_date","Assessment date","date"]]},
    materials:{title:"Learning Materials",table:"learning_materials",select:"id,title,description,material_type,external_url,is_published,courses(course_name),batches(batch_name)",cols:[["title","Title"],["material_type","Type"],["courses.course_name","Course"],["batches.batch_name","Batch"],["is_published","Published"]],hint:"Add links or learning resources for a course or batch.",fields:[["title","Title","text"],["description","Description","textarea"],["material_type","Type","select",["pdf","video","link","image","document","other"]],["course_id","Course (optional)","courses","id","course_name"],["batch_id","Batch (optional)","batches","id","batch_name"],["external_url","Resource URL","text"],["is_published","Publish","checkbox"]]},
    invoices:{title:"Invoices",table:"invoices",select:"id,invoice_no,issue_date,due_date,subtotal,discount_amount,tax_amount,total_amount,status,students(full_name,student_no)",cols:[["invoice_no","Invoice"],["students.full_name","Student"],["issue_date","Date"],["total_amount","Total"],["status","Status"]],hint:"Create a draft invoice. Use Print to produce a printable invoice/PDF (choose Save as PDF in your browser). Draft creation does not post a payment.",fields:[["student_id","Student","students","id","full_name"],["invoice_no","Invoice number","text"],["issue_date","Issue date","date"],["due_date","Due date","date"],["subtotal","Subtotal (LKR)","number"],["discount_amount","Discount (LKR)","number"],["tax_amount","Tax (LKR)","number"],["notes","Notes","textarea"]]},
    payments:{title:"Payments & Receipts",table:"payments",select:"id,receipt_no,amount,payment_method,payment_date,status,reference_no,students(full_name),financial_accounts(account_name)",cols:[["receipt_no","Receipt"],["students.full_name","Student"],["payment_date","Date"],["amount","Amount"],["payment_method","Method"],["financial_accounts.account_name","Account"],["status","Status"]],hint:"Payment history is shown here. Posting money and updating invoice balances must use a verified atomic ledger workflow; this screen does not create financial postings yet.",fields:[]},
    expenses:{title:"Expenses",table:"expenses",select:"id,expense_no,description,vendor,amount,expense_date,payment_status,expense_categories(category_name)",cols:[["expense_no","Expense"],["description","Description"],["expense_categories.category_name","Category"],["vendor","Vendor"],["expense_date","Date"],["amount","Amount"],["payment_status","Status"]],hint:"Record a pending expense. Marking an expense paid should be done through the ledger posting workflow.",fields:[["expense_no","Expense number","text"],["description","Description","text"],["category_id","Category","expense_categories","id","category_name"],["vendor","Vendor","text"],["amount","Amount (LKR)","number"],["expense_date","Expense date","date"],["payment_status","Payment status","select",["pending","paid","partially_paid","cancelled"]],["bill_reference","Bill reference","text"],["notes","Notes","textarea"]]},
    accounts:{title:"Financial Accounts",table:"financial_account_balances",select:"financial_account_id,account_name,account_type,opening_balance,current_balance,is_active",cols:[["account_name","Account"],["account_type","Type"],["opening_balance","Opening balance"],["current_balance","Current balance"],["is_active","Active"]],hint:"Balances are derived from the account ledger. Add or change accounts only after confirming opening balances.",fields:[]},
    certificates:{title:"Certificates",table:"certificates",select:"id,certificate_no,issue_date,recipient_name,course_title,grade,status,enrollments(enrollment_no,students(full_name))",cols:[["certificate_no","Certificate"],["recipient_name","Recipient"],["course_title","Course"],["issue_date","Issue date"],["grade","Grade"],["status","Status"]],hint:"Issue a certificate for a completed enrollment. Print opens a certificate layout; choose Save as PDF in the print dialog.",fields:[["enrollment_id","Completed enrollment","enrollments","id","enrollment_no"],["certificate_no","Certificate number","text"],["issue_date","Issue date","date"],["grade","Grade / result","text"]]},
    staff:{title:"Staff",table:"staff",select:"id,staff_no,full_name,role_title,phone,email,employment_status",cols:[["staff_no","Staff no."],["full_name","Name"],["role_title","Role"],["phone","Phone"],["email","Email"],["employment_status","Status"]],hint:"Maintain lecturers and academy staff.",fields:[["staff_no","Staff number","text"],["full_name","Full name","text"],["role_title","Role","text"],["phone","Phone","text"],["email","Email","text"],["address","Address","textarea"],["employment_status","Status","select",["active","inactive"]]]},
    inventory:{title:"Inventory",table:"inventory_items",select:"id,item_code,item_name,category,quantity,unit,purchase_cost,condition_status",cols:[["item_code","Code"],["item_name","Item"],["category","Category"],["quantity","Qty"],["unit","Unit"],["purchase_cost","Cost"],["condition_status","Condition"]],hint:"Track academy equipment and supplies.",fields:[["item_code","Item code","text"],["item_name","Item name","text"],["category","Category","text"],["quantity","Quantity","number"],["unit","Unit","text"],["purchase_date","Purchase date","date"],["purchase_cost","Purchase cost","number"],["condition_status","Condition","select",["good","needs_repair","damaged","disposed"]],["notes","Notes","textarea"]]},
    inquiries:{title:"Inquiries & Applications",table:"inquiries",select:"id,inquiry_no,full_name,phone,email,source,status,created_at,courses(course_name)",cols:[["inquiry_no","Inquiry"],["full_name","Name"],["phone","Phone"],["courses.course_name","Course"],["source","Source"],["status","Status"]],hint:"Review prospective student inquiries. Public website applications are in the Registration Applications table.",fields:[["inquiry_no","Inquiry number","text"],["full_name","Full name","text"],["phone","Phone","text"],["email","Email","text"],["source","Source","select",["website","facebook","instagram","walk_in","referral","other"]],["status","Status","select",["new","contacted","follow_up","converted","not_interested","closed"]],["message","Message","textarea"]]},
    reports:{title:"Reports & Analytics",special:"reports"},
    settings:{title:"Academy Settings",table:"academy_settings",select:"id,academy_name,tagline,email,phone,address,website_url,currency_code,timezone,invoice_prefix,certificate_prefix",cols:[["academy_name","Academy"],["email","Email"],["phone","Phone"],["address","Address"],["currency_code","Currency"],["timezone","Timezone"]],hint:"Academy identity and document numbering settings.",fields:[]}
  };
  function val(obj,path){return path.split(".").reduce((a,k)=>a?.[k],obj);}
  function fieldHtml(f,i){
    const [name,label,type,arg1,arg2]=f; const id="mf-"+name;
    if(type==="checkbox") return '<label><span>'+esc(label)+'</span><input id="'+id+'" type="checkbox"></label>';
    if(type==="select") return '<label>'+esc(label)+'<select id="'+id+'">'+arg1.map(x=>'<option value="'+esc(x)+'">'+esc(x.replaceAll("_"," "))+'</option>').join("")+'</select></label>';
    if(["students","courses","batches","enrollments","class_sessions","expense_categories"].includes(type))
      return '<label>'+esc(label)+'<select id="'+id+'" data-source="'+type+'" data-value="'+arg1+'" data-label="'+arg2+'"><option value="">Loading…</option></select></label>';
    const inputType=type==="date"?"date":type==="number"?"number":"text";
    return '<label class="'+(type==="textarea"?"wide":"")+'">'+esc(label)+(type==="textarea"?'<textarea id="'+id+'" rows="2"></textarea>':'<input id="'+id+'" type="'+inputType+'" '+(type==="number"?'min="0" step="0.01"':'')+' '+(name==="issue_date"||name==="expense_date"?"value=\""+today()+"\"":"")+'></label>';
  }
  async function fillForeignKeys(root){
    for(const el of root.querySelectorAll("select[data-source]")){
      const source=el.dataset.source; const {data,error}=await window.AURA_DB.from(source).select(el.dataset.value+","+el.dataset.label).order(el.dataset.label);
      if(error) throw error;
      const optional=["batch_id","course_id"].includes(el.id.replace("mf-",""));
      el.innerHTML=(optional?'<option value="">— None —</option>':"")+(data||[]).map(x=>'<option value="'+esc(x[el.dataset.value])+'">'+esc(x[el.dataset.label])+'</option>').join("");
    }
  }
  function tableHtml(rows,columns){
    if(!rows?.length) return '<div class="empty-state">No records yet.</div>';
    return '<div class="table-wrap"><table><thead><tr>'+columns.map(c=>'<th>'+esc(c[1])+'</th>').join("")+(columns.some(c=>c[0]==="invoice_no"||c[0]==="certificate_no")?'<th>Action</th>':"")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+columns.map(c=>{let v=val(r,c[0]);if(c[0].includes("amount")||c[0].includes("fee")||c[0].includes("balance")||c[0]==="subtotal"||c[0]==="total_amount"||c[0]==="purchase_cost")v=money(v);if(c[0].endsWith("date")||c[0]==="issue_date")v=date(v);if(typeof v==="boolean")v=v?"Yes":"No";return '<td>'+esc(v??"—")+'</td>';}).join("")+(r.invoice_no?'<td><button class="text-btn" data-print-invoice="'+esc(r.id)+'">Print</button></td>':r.certificate_no?'<td><button class="text-btn" data-print-certificate="'+esc(r.id)+'">Print</button></td>':"")+'</tr>').join("")+'</tbody></table></div>';
  }
  async function load(view){
    const root=$("view-module"), c=cfg[view]; if(!root||!c)return;
    root.classList.remove("hidden");
    root.innerHTML='<div class="page-heading"><div><p class="eyebrow">AURA ACADEMY LK</p><h1>'+esc(c.title)+'</h1><p class="muted">Manage '+esc(c.title.toLowerCase())+' records.</p></div></div><div class="module-hint">'+esc(c.hint||"")+'</div><div class="panel"><div class="module-toolbar"><strong>'+esc(c.title)+' records</strong><div class="module-actions">'+(c.fields?.length?'<button class="btn primary" id="module-add">＋ Add new</button>':"")+'<button class="btn secondary" id="module-refresh">Refresh</button></div></div><div id="module-table" class="table-wrap"><div class="empty-state">Loading records…</div></div></div><div id="module-form-wrap"></div>';
    if(c.special==="reports"){await reports(root);return;}
    await refresh(view);
    $("module-refresh")?.addEventListener("click",()=>refresh(view));
    $("module-add")?.addEventListener("click",()=>openForm(view));
    root.querySelectorAll("[data-print-invoice]").forEach(b=>b.addEventListener("click",()=>printInvoice(b.dataset.printInvoice)));
    root.querySelectorAll("[data-print-certificate]").forEach(b=>b.addEventListener("click",()=>printCertificate(b.dataset.printCertificate)));
  }
  async function refresh(view){
    const c=cfg[view];let q=window.AURA_DB.from(c.table).select(c.select).limit(100);
    if(c.table!=="financial_account_balances")q=q.order("created_at",{ascending:false});
    const {data,error}=await q;if(error)throw error;
    $("module-table").innerHTML=tableHtml(data||[],c.cols);
    $("view-module").querySelectorAll("[data-print-invoice]").forEach(b=>b.addEventListener("click",()=>printInvoice(b.dataset.printInvoice)));
    $("view-module").querySelectorAll("[data-print-certificate]").forEach(b=>b.addEventListener("click",()=>printCertificate(b.dataset.printCertificate)));
  }
  async function openForm(view){
    const c=cfg[view],wrap=$("module-form-wrap");
    wrap.innerHTML='<div class="module-form"><div class="panel-heading"><div><h2>Add '+esc(c.title.replace(/s$/,""))+'</h2><p>Enter the required details.</p></div><button class="icon-btn" id="module-close">✕</button></div><form id="module-form" class="module-form-grid">'+c.fields.map(fieldHtml).join("")+'<div class="wide form-actions"><button type="button" class="btn secondary" id="module-cancel">Cancel</button><button class="btn primary" type="submit">Save</button></div></form></div>';
    $("module-close").onclick=$("module-cancel").onclick=()=>wrap.innerHTML="";
    await fillForeignKeys(wrap);
    $("module-form").onsubmit=async e=>{e.preventDefault();try{
      const row={};for(const f of c.fields){const [name,,type]=f,el=$("mf-"+name);let v=type==="checkbox"?el.checked:el.value;if(v===""&&["date","text","textarea"].includes(type))v=null;if(type==="number")v=Number(v||0);row[name]=v;}
      if(view==="enrollments"){row.discount_amount??=0;row.agreed_fee??=0;row.final_fee=Number(row.agreed_fee)-Number(row.discount_amount);}
      if(view==="invoices"){row.subtotal=Number(row.subtotal||0);row.discount_amount=Number(row.discount_amount||0);row.tax_amount=Number(row.tax_amount||0);row.total_amount=row.subtotal-row.discount_amount+row.tax_amount;row.status="draft";}
      if(view==="certificates"){
        const {data:en,error:ee}=await window.AURA_DB.from("enrollments").select("id,status,students(full_name),courses(course_name)").eq("id",row.enrollment_id).single();if(ee)throw ee;
        if(en.status!=="completed")throw new Error("Certificate only allowed for a completed enrollment.");
        row.recipient_name=en.students.full_name;row.course_title=en.courses.course_name;row.status="draft";
      }
      const {error}=await window.AURA_DB.from(c.table).insert(row);if(error)throw error;
      wrap.innerHTML="";await refresh(view);window.dispatchEvent(new CustomEvent("aura-toast",{detail:"Record saved successfully"}));
    }catch(err){alert(err.message||"Could not save record");}};
  }
  async function printInvoice(id){
    const {data:i,error}=await window.AURA_DB.from("invoices").select("*,students(full_name,student_no,phone,address),invoice_items(*)").eq("id",id).single();if(error){alert(error.message);return;}
    const items=i.invoice_items||[];
    printDoc('<h1>AURA ACADEMY LK</h1><h2>INVOICE</h2><p><b>Invoice:</b> '+esc(i.invoice_no)+' &nbsp; <b>Date:</b> '+date(i.issue_date)+'</p><p><b>Student:</b> '+esc(i.students.full_name)+' ('+esc(i.students.student_no)+')</p><table><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>'+items.map(x=>'<tr><td>'+esc(x.description)+'</td><td>'+x.quantity+'</td><td>'+money(x.unit_price)+'</td><td>'+money(x.line_total)+'</td></tr>').join("")+'</tbody></table><h3>Total: '+money(i.total_amount)+'</h3><p>'+esc(i.notes||"")+'</p>');
  }
  async function printCertificate(id){
    const {data:c,error}=await window.AURA_DB.from("certificates").select("*").eq("id",id).single();if(error){alert(error.message);return;}
    printDoc('<div style="text-align:center;padding:55px 15px;border:8px double #6e58c9"><p> AURA ACADEMY LK </p><h1 style="font-size:34px">CERTIFICATE OF COMPLETION</h1><p>This certificate is proudly presented to</p><h2 style="font-size:30px">'+esc(c.recipient_name)+'</h2><p>for successfully completing</p><h2>'+esc(c.course_title)+'</h2><p>Grade: '+esc(c.grade||"—")+'</p><p>Certificate No: '+esc(c.certificate_no)+'</p><p>Issued: '+date(c.issue_date)+'</p><br><p>________________________<br>Authorized Signature</p></div>');
  }
  function printDoc(content){
    const w=window.open("","_blank");if(!w){alert("Allow pop-ups to print this document.");return;}
    w.document.write('<!doctype html><html><head><title>Aura Academy Document</title><style>body{font-family:Arial,sans-serif;padding:35px;color:#222}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #ddd;padding:12px;text-align:left}h1,h2{text-align:center}@media print{body{padding:12mm}}</style></head><body>'+content+'</body></html>');w.document.close();w.focus();w.print();
  }
  async function reports(root){
    const [s,i,p,e,c]=await Promise.all(["students","invoices","payments","expenses","certificates"].map(t=>window.AURA_DB.from(t).select("*",{count:"exact",head:true})));
    const items=[["Students",s.count],["Invoices",i.count],["Payments",p.count],["Expenses",e.count],["Certificates",c.count]];
    root.innerHTML='<div class="page-heading"><div><p class="eyebrow">AURA ACADEMY LK</p><h1>Reports & Analytics</h1><p class="muted">Current database record overview.</p></div></div><div class="module-card-grid">'+items.map(x=>'<article class="module-card"><p>'+x[0]+'</p><div class="module-stat">'+(x[1]??"—")+'</div></article>').join("")+'</div><div class="module-hint">These are record counts only. Financial statements and reconciled balances require ledger posting to be enabled.</div>';
  }
  window.AuraModules={load};
  window.addEventListener("aura-toast",e=>{const t=$("toast");if(t){t.textContent=e.detail;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000);}});
})();