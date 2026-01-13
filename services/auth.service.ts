import { auth, db } from "@/config/firebase";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  deleteUser as firebaseDeleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";

export type UserRole = "admin" | "pengurus" | "anggota";

export interface User {
  id: string;
  email: string;
  name: string;
  nim?: string;
  angkatan?: string;
  role: UserRole;
}

// ❌ HAPUS SUPER_ADMIN - Semua via Firebase sekarang!

// Login with Firebase
export const login = async (email: string, password: string): Promise<User> => {
  if (!email || !password) {
    throw new Error("Email dan password harus diisi");
  }

  const trimmedEmail = email.toLowerCase().trim();
  const trimmedPassword = password.trim();

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      trimmedEmail,
      trimmedPassword
    );
    const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));

    if (!userDoc.exists()) {
      throw new Error("User data tidak ditemukan");
    }

    const userData = {
      id: userCredential.user.uid,
      ...userDoc.data(),
    } as User;

    console.log("Login successful:", userData);
    return userData;
  } catch (error: any) {
    console.error("Login error:", error);

    if (
      error.code === "auth/user-not-found" ||
      error.code === "auth/wrong-password"
    ) {
      throw new Error("Email atau password salah");
    }
    if (error.code === "auth/invalid-email") {
      throw new Error("Format email tidak valid");
    }
    if (error.code === "auth/invalid-credential") {
      throw new Error("Email atau password salah");
    }
    if (error.code === "auth/too-many-requests") {
      throw new Error("Terlalu banyak percobaan. Coba lagi nanti");
    }

    throw new Error(error.message || "Login gagal");
  }
};

// Register with Firebase
export const register = async (
  email: string,
  password: string,
  name: string,
  nim: string,
  angkatan: string
): Promise<User> => {
  if (!email || !password || !name || !nim || !angkatan) {
    throw new Error("Semua field harus diisi");
  }

  const trimmedEmail = email.toLowerCase().trim();

  // ❌ HAPUS CHECK SUPER ADMIN EMAIL

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      trimmedEmail,
      password
    );

    const userData: User = {
      id: userCredential.user.uid,
      email: trimmedEmail,
      name: name.trim(),
      nim: nim.trim(),
      angkatan: angkatan.trim(),
      role: "anggota", // Default role
    };

    await setDoc(doc(db, "users", userCredential.user.uid), userData);

    console.log("Registration successful:", userData);
    return userData;
  } catch (error: any) {
    console.error("Registration error:", error);

    if (error.code === "auth/email-already-in-use") {
      throw new Error("Email sudah terdaftar");
    }
    if (error.code === "auth/invalid-email") {
      throw new Error("Format email tidak valid");
    }
    if (error.code === "auth/weak-password") {
      throw new Error("Password terlalu lemah (min. 6 karakter)");
    }

    throw new Error(error.message || "Registrasi gagal");
  }
};

// Logout
export const logout = async (): Promise<void> => {
  try {
    await signOut(auth);
    console.log("Logout successful");
  } catch (error) {
    console.error("Logout error:", error);
    throw new Error("Logout gagal");
  }
};

// Delete current user account
export const deleteCurrentAccount = async (password: string): Promise<void> => {
  try {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Tidak ada user yang login");
    }

    if (!currentUser.email) {
      throw new Error("Email user tidak ditemukan");
    }

    // Re-authenticate before delete
    const credential = EmailAuthProvider.credential(
      currentUser.email,
      password
    );

    await reauthenticateWithCredential(currentUser, credential);

    // Delete Firestore document
    await deleteDoc(doc(db, "users", currentUser.uid));

    // Delete Firebase Auth user
    await firebaseDeleteUser(currentUser);

    console.log("Account deleted successfully");
  } catch (error: any) {
    console.error("Error deleting account:", error);

    if (error.code === "auth/wrong-password") {
      throw new Error("Password salah");
    }
    if (error.code === "auth/invalid-credential") {
      throw new Error("Password salah");
    }
    if (error.code === "auth/too-many-requests") {
      throw new Error("Terlalu banyak percobaan. Coba lagi nanti");
    }

    throw new Error(error.message || "Gagal menghapus akun");
  }
};

// Get all users
export const getAllUsers = async (): Promise<User[]> => {
  try {
    const usersQuery = query(collection(db, "users"));
    const snapshot = await getDocs(usersQuery);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as User[];
  } catch (error) {
    console.error("Error getting users:", error);
    throw new Error("Gagal memuat users");
  }
};

// Update user role (Admin only)
export const updateUserRole = async (
  userId: string,
  newRole: UserRole
): Promise<void> => {
  try {
    await updateDoc(doc(db, "users", userId), { role: newRole });
    console.log("User role updated:", userId, newRole);
  } catch (error) {
    console.error("Error updating user role:", error);
    throw new Error("Gagal mengubah role");
  }
};

// Delete user (Admin only)
export const deleteUser = async (userId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "users", userId));
    console.log("User deleted:", userId);
  } catch (error) {
    console.error("Error deleting user:", error);
    throw new Error("Gagal menghapus user");
  }
};

// Get user stats
export const getUserStats = async () => {
  const allUsers = await getAllUsers();

  return {
    total: allUsers.length,
    admin: allUsers.filter((u) => u.role === "admin").length,
    pengurus: allUsers.filter((u) => u.role === "pengurus").length,
    anggota: allUsers.filter((u) => u.role === "anggota").length,
  };
};

// Listen to auth state changes
export const onAuthChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      console.log("Auth state changed - user logged in:", firebaseUser.email);

      try {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          callback({
            id: firebaseUser.uid,
            ...userDoc.data(),
          } as User);
        } else {
          console.error("User document not found");
          callback(null);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        callback(null);
      }
    } else {
      console.log("Auth state changed - user logged out");
      callback(null);
    }
  });
};
