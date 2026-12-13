/* Firebase (sign-in + protected book text). The web config below is public by design; protection comes from the Firestore rules. */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,setDoc,deleteDoc,query,orderBy,getDoc,Timestamp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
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

/* Paid subscribers: one document per email in "subscribers" with an expiry date */
export async function mySub(){const u=auth.currentUser;if(!u)return null;const s=await getDoc(doc(db,"subscribers",u.email.toLowerCase()));return s.exists()?s.data():null}
export async function listSubs(){const s=await getDocs(collection(db,"subscribers"));return s.docs.map(d=>({email:d.id,until:d.data().until.toDate()}))}
export async function setSub(email,months){const t=new Date();t.setMonth(t.getMonth()+months);await setDoc(doc(db,"subscribers",email.toLowerCase()),{until:Timestamp.fromDate(t),months})}
export const delSub=email=>deleteDoc(doc(db,"subscribers",email.toLowerCase()));
