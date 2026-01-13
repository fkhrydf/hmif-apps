import { auth } from "@/config/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export interface User {
  uid: string;
  email: string;
  name: string;
  displayName?: string | null;
  role: "user" | "admin";
  nim?: string | null;
  department?: string | null;
  angkatan?: string | null;
  phone?: string | null;
  photoURL?: string | null;
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const savedUser = await AsyncStorage.getItem("user");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          const userData: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            name:
              firebaseUser.displayName ||
              firebaseUser.email?.split("@")[0] ||
              "User",
            displayName: firebaseUser.displayName,
            role: "user",
            nim: null,
            department: null,
            angkatan: null,
            phone: null,
            photoURL: firebaseUser.photoURL || null,
          };
          await AsyncStorage.setItem("user", JSON.stringify(userData));
          setUser(userData);
        }
      } else {
        await AsyncStorage.removeItem("user");
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const userData: User = {
        uid: userCredential.user.uid,
        email: userCredential.user.email || "",
        name:
          userCredential.user.displayName ||
          userCredential.user.email?.split("@")[0] ||
          "User",
        displayName: userCredential.user.displayName,
        role: "user",
        nim: null,
        department: null,
        angkatan: null,
        phone: null,
        photoURL: userCredential.user.photoURL || null,
      };

      await AsyncStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
    } catch (error: any) {
      console.error("Login error:", error);
      throw new Error(getErrorMessage(error.code));
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Update profile with name
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: name,
        });
      }

      const userData: User = {
        uid: userCredential.user.uid,
        email: userCredential.user.email || "",
        name: name,
        displayName: name,
        role: "user",
        nim: null,
        department: null,
        angkatan: null,
        phone: null,
        photoURL: null,
      };

      await AsyncStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
    } catch (error: any) {
      console.error("Register error:", error);
      throw new Error(getErrorMessage(error.code));
    }
  };

  const getErrorMessage = (errorCode: string) => {
    switch (errorCode) {
      case "auth/invalid-email":
        return "Format email tidak valid";
      case "auth/user-disabled":
        return "Akun ini telah dinonaktifkan";
      case "auth/user-not-found":
        return "Email tidak terdaftar";
      case "auth/wrong-password":
        return "Password salah";
      case "auth/email-already-in-use":
        return "Email sudah digunakan";
      case "auth/weak-password":
        return "Password terlalu lemah (minimal 6 karakter)";
      case "auth/network-request-failed":
        return "Koneksi internet bermasalah";
      case "auth/too-many-requests":
        return "Terlalu banyak percobaan. Coba lagi nanti";
      case "auth/invalid-credential":
        return "Email atau password salah";
      default:
        return "Terjadi kesalahan. Silakan coba lagi";
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem("user");
      setUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
