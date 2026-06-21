import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCpyMCjrVnObECMqqihOJod7fBDcJVrlKQ",
  authDomain: "just-effect-jwx5p.firebaseapp.com",
  projectId: "just-effect-jwx5p",
  storageBucket: "just-effect-jwx5p.firebasestorage.app",
  messagingSenderId: "718172019473",
  appId: "1:718172019473:web:6de6d3ec0e048feba20ab0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-0965183b-a032-48d4-aeb0-c5a0d2ff6973");
export const auth = getAuth(app);
