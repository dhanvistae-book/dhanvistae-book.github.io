/* Firebase (sign-in + protected book text). The web config below is public by design; protection comes from the Firestore rules. */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,setDoc,deleteDoc,query,orderBy,getDoc,Timestamp,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyAEkeM418-DcDBLj6OHwXWsVgMeKLzawlQ",authDomain:"library-870bb.firebaseapp.com",projectId:"library-870bb",storageBucket:"library-870bb.firebasestorage.app",messagingSenderId:"280904959472",appId:"1:280904959472:web:4f19ffbd49596987c00935"});
export const auth=getAuth(app),db=getFirestore(app);
export const onUser=cb=>onAuthStateChanged(auth,cb);
export const signIn=(e,p)=>signInWithEmailAndPassword(auth,e,p);
export const signUp=(e,p)=>createUserWithEmailAndPassword(auth,e,p);
export const google=()=>signInWithPopup(auth,new GoogleAuthProvider());
export const out=()=>signOut(auth);
const PART=250000;
export async function readPrivate(id,col="books_private"){const s=await getDocs(query(collection(db,col,id,"parts"),orderBy("n")));return s.docs.map(d=>d.data().text).join("")}
export async function deletePrivate(id,col="books_private"){const s=await getDocs(collection(db,col,id,"parts"));for(const d of s.docs)await deleteDoc(d.ref)}
export async function writePrivate(id,text,col="books_private"){await deletePrivate(id,col);for(let i=0,n=0;i<text.length;i+=PART,n++)await setDoc(doc(db,col,id,"parts",String(n).padStart(4,"0")),{n,text:text.slice(i,i+PART)})}

/* Readers: profile (written by the reader) and access (written only by the admin) */
export async function touchUser(u){const r=doc(db,"users",u.uid),s=await getDoc(r);const d={uid:u.uid,email:(u.email||"").toLowerCase(),name:u.displayName||"",photo:u.photoURL||"",lastLogin:serverTimestamp()};if(!s.exists())d.createdAt=serverTimestamp();await setDoc(r,d,{merge:true})}
export async function myAccess(){const u=auth.currentUser;if(!u)return{};const s=await getDoc(doc(db,"access",u.uid));if(!s.exists())return{};const d=s.data();return{blocked:!!d.blocked,ads:d.ads,paidUntil:d.paidUntil?d.paidUntil.toDate():null}}
export async function listUsers(){const [us,as]=await Promise.all([getDocs(collection(db,"users")),getDocs(collection(db,"access"))]);const A={};as.docs.forEach(d=>A[d.id]=d.data());
 return us.docs.map(d=>{const x=d.data(),a=A[d.id]||{};return{uid:d.id,email:x.email||"",name:x.name||"",lastLogin:x.lastLogin?x.lastLogin.toDate():null,blocked:!!a.blocked,ads:a.ads,note:a.note||"",paidUntil:a.paidUntil?a.paidUntil.toDate():null}}).sort((p,q)=>(q.lastLogin||0)-(p.lastLogin||0))}
export async function setAccess(uid,p){const d={...p,updatedAt:serverTimestamp()};if(d.paidUntil instanceof Date)d.paidUntil=Timestamp.fromDate(d.paidUntil);await setDoc(doc(db,"access",uid),d,{merge:true})}
