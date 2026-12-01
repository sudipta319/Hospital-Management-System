const $ = (id) => document.getElementById(id);
const todayISO = new Date().toISOString().slice(0,10);
$("today").textContent = new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});

const seed = {
  patients: [
    {id:"P1001",name:"Aarav Sharma",age:32,gender:"Male",phone:"9876543210",blood:"B+"},
    {id:"P1002",name:"Diya Das",age:25,gender:"Female",phone:"9876501234",blood:"O+"},
    {id:"P1003",name:"Rahul Roy",age:48,gender:"Male",phone:"9830012345",blood:"A+"}
  ],
  doctors: [
    {id:"D101",name:"Dr. Ananya Sen",specialty:"Cardiology",phone:"9000011111",email:"ananya@carepoint.demo"},
    {id:"D102",name:"Dr. Arjun Mehta",specialty:"Neurology",phone:"9000022222",email:"arjun@carepoint.demo"},
    {id:"D103",name:"Dr. Priya Nair",specialty:"General Medicine",phone:"9000033333",email:"priya@carepoint.demo"}
  ],
  appointments: [
    {id:"A2001",patient:"Aarav Sharma",doctor:"Dr. Ananya Sen",date:todayISO,time:"10:00",reason:"Regular check-up",status:"Confirmed"},
    {id:"A2002",patient:"Diya Das",doctor:"Dr. Priya Nair",date:todayISO,time:"11:30",reason:"Fever",status:"Pending"},
    {id:"A2003",patient:"Rahul Roy",doctor:"Dr. Arjun Mehta",date:todayISO,time:"14:00",reason:"Headache",status:"Confirmed"}
  ]
};
let db;
try { db = JSON.parse(localStorage.getItem("carepoint-data")) || seed; } catch { db = seed; }
function save(){localStorage.setItem("carepoint-data",JSON.stringify(db));renderAll();}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function statusTag(s){return `<span class="tag ${s.toLowerCase()}">${esc(s)}</span>`;}
function emptyRow(cols,msg="No records found"){return `<tr><td colspan="${cols}" class="empty">${msg}</td></tr>`;}
function renderDashboard(){
  $("stat-patients").textContent=db.patients.length;$("stat-doctors").textContent=db.doctors.length;
  $("stat-appointments").textContent=db.appointments.length;
  $("stat-today").textContent=db.appointments.filter(a=>a.date===todayISO&&a.status!=="Cancelled").length;
  const rows=[...db.appointments].sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,5);
  $("recent-appointments").innerHTML=rows.length?rows.map(a=>`<tr><td class="patient-name">${esc(a.patient)}</td><td>${esc(a.doctor)}</td><td>${esc(a.date)}</td><td>${statusTag(a.status)}</td></tr>`).join(""):emptyRow(4);
}
function renderPatients(){
 const q=($("patient-search")?.value||"").toLowerCase();
 const list=db.patients.filter(p=>(p.name+" "+p.phone+" "+p.id).toLowerCase().includes(q));
 $("patient-count").textContent=`${list.length} records`;
 $("patients-table").innerHTML=list.length?list.map(p=>`<tr><td>${esc(p.id)}</td><td class="patient-name">${esc(p.name)}</td><td>${esc(p.age)}</td><td>${esc(p.gender)}</td><td>${esc(p.phone)}</td><td>${esc(p.blood)}</td><td><button class="action-btn" data-delete="patient" data-id="${esc(p.id)}">Delete</button></td></tr>`).join(""):emptyRow(7);
}
function renderDoctors(){
 $("doctors-grid").innerHTML=db.doctors.length?db.doctors.map(d=>`<article class="doctor-card"><div class="doctor-avatar">⚕</div><h3>${esc(d.name)}</h3><p>${esc(d.specialty)}</p><small>☎ ${esc(d.phone)}<br>✉ ${esc(d.email||"Not provided")}</small><div style="margin-top:15px"><button class="action-btn" data-delete="doctor" data-id="${esc(d.id)}">Remove doctor</button></div></article>`).join(""):`<div class="panel empty">No doctors registered.</div>`;
}
function renderAppointments(){
 const q=($("appointment-search")?.value||"").toLowerCase();
 const list=[...db.appointments].filter(a=>(a.patient+" "+a.doctor+" "+a.id).toLowerCase().includes(q)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 $("appointment-count").textContent=`${list.length} bookings`;
 $("appointments-table").innerHTML=list.length?list.map(a=>`<tr><td>${esc(a.id)}</td><td class="patient-name">${esc(a.patient)}</td><td>${esc(a.doctor)}</td><td>${esc(a.date)}</td><td>${esc(a.time)}</td><td>${esc(a.reason)}</td><td>${statusTag(a.status)}</td><td><button class="action-btn" data-status="${esc(a.id)}">${a.status==="Confirmed"?"Cancel":"Confirm"}</button></td></tr>`).join(""):emptyRow(8);
}
function renderAll(){renderDashboard();renderPatients();renderDoctors();renderAppointments();}
function navigate(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 $(`${page}-page`).classList.add("active");
 document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 $("page-title").textContent=page[0].toUpperCase()+page.slice(1);
}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
$("patient-search").addEventListener("input",renderPatients);$("appointment-search").addEventListener("input",renderAppointments);

const backdrop=$("modal-backdrop"),form=$("record-form");
let currentType="";
const fields={
 patient:[["name","Full name","text",true],["age","Age","number",true],["gender","Gender","select",true,["Male","Female","Other"]],["phone","Phone number","tel",true],["blood","Blood group","select",true,["A+","A-","B+","B-","AB+","AB-","O+","O-"]]],
 doctor:[["name","Doctor name","text",true],["specialty","Specialization","select",true,["Cardiology","Neurology","General Medicine","Orthopedics","Pediatrics","Dermatology","Other"]],["phone","Phone number","tel",true],["email","Email address","email",false]],
 appointment:[["patient","Patient","select",true],["doctor","Doctor","select",true],["date","Appointment date","date",true],["time","Appointment time","time",true],["reason","Reason for visit","text",true]]
};
function openModal(type){
 currentType=type;const names={patient:"Register Patient",doctor:"Add Doctor",appointment:"Book Appointment"};$("modal-title").textContent=names[type];
 let config=fields[type];
 $("form-fields").innerHTML=config.map(([name,label,inputType,required,options])=>{
  let control=inputType==="select"?`<select name="${name}" required="${required}"><option value="">Select ${label.toLowerCase()}</option>${(name==="patient"?db.patients.map(p=>p.name):name==="doctor"?db.doctors.map(d=>d.name):options).map(v=>`<option>${esc(v)}</option>`).join("")}</select>`:`<input name="${name}" type="${inputType}" ${required?"required":""} ${name==="age"?'min="0" max="120"':""} ${name==="date"?'min="'+todayISO+'" value="'+todayISO+'"':""} placeholder="${label}">`;
  return `<div class="field ${name==="reason"?"full":""}"><label>${label}${required?" *":""}</label>${control}</div>`;
 }).join("");
 if(type==="appointment"&&(!db.patients.length||!db.doctors.length)){toast("Add at least one patient and one doctor first.");return;}
 backdrop.classList.add("show");
}
document.querySelectorAll("[data-modal]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.modal)));
function closeModal(){backdrop.classList.remove("show");form.reset();}
$("close-modal").addEventListener("click",closeModal);$("cancel-modal").addEventListener("click",closeModal);
backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeModal();});
form.addEventListener("submit",e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(form).entries());
 if(currentType==="patient"){
  db.patients.push({id:"P"+(1001+Date.now()%8999),...data,age:Number(data.age)});
 }else if(currentType==="doctor"){
  db.doctors.push({id:"D"+(101+Date.now()%899),...data});
 }else{
  db.appointments.push({id:"A"+(2001+Date.now()%7999),...data,status:"Pending"});
 }
 save();closeModal();toast("Record saved successfully.");
});
document.addEventListener("click",e=>{
 const del=e.target.closest("[data-delete]");
 if(del){const kind=del.dataset.delete,id=del.dataset.id;if(!confirm("Delete this record?"))return;
  if(kind==="patient"){const p=db.patients.find(x=>x.id===id);if(db.appointments.some(a=>a.patient===p?.name)){toast("Cannot delete: patient has appointments.");return;}db.patients=db.patients.filter(x=>x.id!==id);}
  else db.doctors=db.doctors.filter(x=>x.id!==id);
  save();toast("Record deleted.");}
 const toggle=e.target.closest("[data-status]");
 if(toggle){const a=db.appointments.find(x=>x.id===toggle.dataset.status);if(a){a.status=a.status==="Confirmed"?"Cancelled":"Confirmed";save();toast("Appointment status updated.");}}
});
let toastTimer;function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600);}
renderAll();
