import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { doc, getFirestore, setDoc } from "firebase/firestore";

// Paste Firebase Config kamu di sini
const firebaseConfig = {
  apiKey: "AIzaSyB9yZat5OtLcUwy8-5zw4UXAtCR-JoRGyo",
  authDomain: "hmif-ummi-app.firebaseapp.com",
  projectId: "hmif-ummi-app",
  storageBucket: "hmif-ummi-app.firebasestorage.app",
  messagingSenderId: "1042457013728",
  appId: "1:1042457013728:web:998fb651ddee0de71fcf85",
  measurementId: "G-S9QLCLPPH0",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const createSuperAdmin = async () => {
  const SUPER_ADMIN = {
    email: "hmif@ummi.ac.id",
    password: "hmifummiti23",
    name: "HMIF Admin",
    role: "admin",
  };

  try {
    console.log("Creating super admin...");

    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      SUPER_ADMIN.email,
      SUPER_ADMIN.password
    );

    console.log("Auth user created, UID:", userCredential.user.uid);

    // Create Firestore document
    await setDoc(doc(db, "users", userCredential.user.uid), {
      email: SUPER_ADMIN.email,
      name: SUPER_ADMIN.name,
      role: SUPER_ADMIN.role,
    });

    console.log("✅ Super Admin created successfully!");
    console.log("UID:", userCredential.user.uid);
    console.log("Email:", SUPER_ADMIN.email);
    console.log("Password:", SUPER_ADMIN.password);
    console.log("\nYou can now login with these credentials!");

    process.exit(0);
  } catch (error: any) {
    if (error.code === "auth/email-already-in-use") {
      console.log("⚠️ Super Admin already exists");
    } else {
      console.error("❌ Error creating super admin:", error.message);
    }
    process.exit(1);
  }
};

// Run
createSuperAdmin();
