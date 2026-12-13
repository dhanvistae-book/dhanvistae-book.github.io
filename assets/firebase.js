/* Firebase (sign-in + protected book text). The web config below is public by design; protection comes from the Firestore rules. */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,setDoc,deleteDoc,query,orderBy} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyAEkeM418-DcDBLj6OHwXWsVgMeKLzawlQ",authDomain:"library-870bb.firebaseapp.com",projectId:"library-870bb",storageBucket:"library-870bb.firebasestorage.app",messagingSenderId:"280904959472",appId:"1:280904959472:web:4f19ffbd49596987c00935"});
export const auth=getAuth(app),db=getFirestore(app);
export const onUser=cb=>onAuthStateChanged(auth,cb);
export const signIn=(e,p)=>signInWithEmailAndPassword(auth,e,p);
export const signUp=(e,p)=>createUserWithEmailAndPassword(auth,e,p);
export const google=()=>signInWithPopup(auth,new GoogleAuthProvider());
export const out=()=>signOut(auth);
const PART=250000;
export async function readPrivate(id){const s=await getDocs(query(collection(db,"books_private",id,"parts"),orderBy("n")));return s.docs.map(d=>d.data().text).join("")}
export async function deletePrivate(id){const s=await getDocs(collection(db,"books_private",id,"parts"));for(const d of s.docs)await deleteDoc(d.ref)}
export async function writePrivate(id,text){await deletePrivate(id);for(let i=0,n=0;i<text.length;i+=PART,n++)await setDoc(doc(db,"books_private",id,"parts",String(n).padStart(4,"0")),{n,text:text.slice(i,i+PART)})}
