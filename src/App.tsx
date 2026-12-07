import {useEffect,useMemo,useState} from 'react';
import Landing from './Landing';
import Workspace from './Workspace';
import type {FeeRequest,Payment,Student} from './models';

const seeds:Student[]=[
 {name:'Aarav Sharma',id:'EDU-2024-018',course:'B.Com Â· Year 2',email:'aarav@email.com',fee:12500,status:'Active',autopay:'Not set up',attendancePercent:94,programRank:3},
 {name:'Ananya Patel',id:'EDU-2024-024',course:'B.Sc Â· Year 1',email:'ananya@email.com',fee:15000,status:'Active',autopay:'Not set up',attendancePercent:97,programRank:1},
 {name:'Rohan Mehta',id:'EDU-2023-011',course:'B.Tech Â· Year 3',email:'rohan@email.com',fee:18000,status:'Active',autopay:'Not set up',attendancePercent:88,programRank:7},
 {name:'Isha Gupta',id:'EDU-2024-031',course:'B.A. Â· Year 1',email:'isha@email.com',fee:10000,status:'Active',autopay:'Not set up',attendancePercent:91,programRank:5},
 {name:'Kabir Singh',id:'EDU-2023-006',course:'B.Com Â· Year 3',email:'kabir@email.com',fee:12500,status:'Active',autopay:'Not set up',attendancePercent:89,programRank:9}
];
const seedPayments:Payment[]=[
 {id:'p1',studentId:'EDU-2024-018',name:'Aarav Sharma',amount:12500,date:'Dec 06, 2026',status:'Paid',method:'UPI Â· Demo',reference:'DEMO-26-A018',category:'Monthly tuition'},
 {id:'p2',studentId:'EDU-2024-024',name:'Ananya Patel',amount:15000,date:'Dec 06, 2026',status:'Paid',method:'UPI Â· Demo',reference:'DEMO-26-A024',category:'Monthly tuition'},
 {id:'p3',studentId:'EDU-2023-011',name:'Rohan Mehta',amount:18000,date:'Dec 05, 2026',status:'Pending',method:'Demo link',reference:'DEMO-26-R011',category:'Monthly tuition'},
 {id:'p4',studentId:'EDU-2024-031',name:'Isha Gupta',amount:10000,date:'Dec 04, 2026',status:'Failed',method:'UPI Â· Demo',reference:'DEMO-26-I031',category:'Monthly tuition'},
 {id:'p5',studentId:'EDU-2023-006',name:'Kabir Singh',amount:12500,date:'Dec 03, 2026',status:'Paid',method:'UPI Â· Demo',reference:'DEMO-26-K006',category:'Monthly tuition'}
];
const seededCredentials:Record<string,string>=Object.fromEntries(seeds.map(s=>[s.id,'demo123']));
const readList=<T,>(key:string,fallback:T[]):T[]=>{try{const value=localStorage.getItem(key);return value?JSON.parse(value) as T[]:fallback}catch{return fallback}};
export default function App(){
 const[theme,setTheme]=useState(localStorage.getItem('edumine-theme')||'light');
 const[students,setStudents]=useState<Student[]>(()=>readList('edumine-students',seeds));
 const[credentials,setCredentials]=useState<Record<string,string>>(()=>{try{const saved=JSON.parse(localStorage.getItem('edumine-credentials')||'{}') as Record<string,string>;return {...seededCredentials,...saved}}catch{return seededCredentials}});
 const[payments,setPayments]=useState<Payment[]>(()=>readList('edumine-payments',seedPayments));
 const[requests,setRequests]=useState<FeeRequest[]>(()=>readList('edumine-requests',[]));
 const[activeStudent,setActiveStudent]=useState<Student>();
 const initialRef=new URLSearchParams(window.location.search).get('payment');
 const[mode,setMode]=useState<'home'|'admin'|'student'|'checkout'>(initialRef?'checkout':'home');
 const checkout=useMemo(()=>requests.find(r=>r.reference===initialRef),[requests,initialRef]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('edumine-theme',theme)},[theme]);
 useEffect(()=>localStorage.setItem('edumine-students',JSON.stringify(students)),[students]);
 useEffect(()=>localStorage.setItem('edumine-credentials',JSON.stringify(credentials)),[credentials]);
 useEffect(()=>localStorage.setItem('edumine-payments',JSON.stringify(payments)),[payments]);
 useEffect(()=>localStorage.setItem('edumine-requests',JSON.stringify(requests)),[requests]);
 const goHome=()=>{window.history.replaceState({},'',window.location.pathname);setMode('home');setActiveStudent(undefined)};
 const loginStudent=(identifier:string,password:string)=>{const key=identifier.trim().replace(/\s+/g,' ').toLowerCase();const found=students.find(s=>s.id.toLowerCase()===key||s.email.toLowerCase()===key||s.name.trim().replace(/\s+/g,' ').toLowerCase()===key);if(!found||found.status!=='Active'||!password)return false;const existing=credentials[found.id];if(existing&&existing!==password)return false;if(!existing)setCredentials(prev=>({...prev,[found.id]:password}));setActiveStudent(found);setMode('student');return true};
 const registerStudent=(data:{name:string;email:string;course:string;fee:number;password:string})=>{const existing=students.find(s=>s.email.toLowerCase()===data.email.trim().toLowerCase());if(existing)return '';const year=new Date().getFullYear();const seq=String(students.length+1).padStart(3,'0');const {password,...profile}=data;const student:Student={...profile,name:data.name.trim(),email:data.email.trim(),id:`EDU-${year}-${seq}`,status:'Active',autopay:'Not set up'};setStudents(prev=>[student,...prev]);setCredentials(prev=>({...prev,[student.id]:password}));return student.id};
 const addStudent=(data:{name:string;email:string;course:string;fee:number})=>registerStudent({...data,password:'demo123'});
 const updateMonthlyFee=(id:string,fee:number)=>setStudents(prev=>prev.map(s=>s.id===id?{...s,fee}:s));
 const createRequest=(data:Omit<FeeRequest,'id'|'reference'|'link'|'createdAt'|'status'>)=>{const reference=`EDM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;const request:FeeRequest={...data,id:crypto.randomUUID(),reference,link:`${window.location.origin}${import.meta.env.BASE_URL}?payment=${encodeURIComponent(reference)}&amount=${encodeURIComponent(String(data.amount))}`,createdAt:new Date().toISOString(),status:'Pending'};setRequests(prev=>[request,...prev]);return request};
 const payRequest=(request:FeeRequest)=>{if(request.status==='Paid')return;setRequests(prev=>prev.map(r=>r.id===request.id?{...r,status:'Paid'}:r));setPayments(prev=>[{id:crypto.randomUUID(),studentId:request.studentId,name:request.studentName,amount:request.amount,date:new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}),status:'Paid',method:'Demo payment link',reference:request.reference,category:request.category},...prev]);if(activeStudent?.id!==request.studentId)goHome()};
 const payMonthly=(student:Student)=>setPayments(prev=>[{id:crypto.randomUUID(),studentId:student.id,name:student.name,amount:student.fee,date:new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}),status:'Paid',method:'Simulated UPI',reference:`DEMO-${Date.now().toString(36).toUpperCase()}`,category:'Monthly tuition'},...prev]);
 const mandate=(status:Student['autopay'])=>{if(!activeStudent)return;const updated={...activeStudent,autopay:status};setStudents(prev=>prev.map(s=>s.id===updated.id?updated:s));setActiveStudent(updated)};
 if(mode==='home')return <Landing onStudent={(id,password)=>loginStudent(id,password)} onRegister={registerStudent} onAdmin={()=>setMode('admin')} theme={theme} onTheme={()=>setTheme(t=>t==='light'?'dark':'light')}/>;
 return <Workspace mode={mode} students={students} student={activeStudent} payments={payments} requests={requests} checkout={checkout} theme={theme} onTheme={()=>setTheme(t=>t==='light'?'dark':'light')} onHome={goHome} onCreateStudent={addStudent} onUpdateMonthlyFee={updateMonthlyFee} onCreateRequest={createRequest} onPayRequest={payRequest} onPayFee={payMonthly} onMandate={mandate}/>;
}
