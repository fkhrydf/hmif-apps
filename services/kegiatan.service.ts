import { db, storage } from "@/config/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";

export interface Kegiatan {
  id: string;
  title: string;
  description: string;
  date?: string;
  time?: string;
  location: string;
  category: string;
  image?: string;
  status: "mendatang" | "berlangsung" | "selesai";
  participants?: number;
  maxParticipants?: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

// Get all kegiatan
export const getAllKegiatan = async (): Promise<Kegiatan[]> => {
  try {
    console.log("🔵 Fetching all kegiatan from Firestore...");

    const querySnapshot = await getDocs(
      query(collection(db, "kegiatan"), orderBy("createdAt", "desc"))
    );

    const kegiatanList: Kegiatan[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();

      console.log("📦 Kegiatan doc:", {
        id: doc.id,
        title: data.title,
        date: data.date,
      });

      kegiatanList.push({
        id: doc.id,
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        location: data.location,
        category: data.category,
        image: data.image,
        status: data.status,
        participants: data.participants || 0,
        maxParticipants: data.maxParticipants,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        createdBy: data.createdBy,
      });
    });

    console.log("✅ Total kegiatan loaded:", kegiatanList.length);
    return kegiatanList;
  } catch (error) {
    console.error("❌ Error getting kegiatan:", error);
    throw error;
  }
};

// Get kegiatan by category
export const getKegiatanByCategory = async (
  category: string
): Promise<Kegiatan[]> => {
  try {
    const q = query(
      collection(db, "kegiatan"),
      where("category", "==", category),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);

    const kegiatanList: Kegiatan[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      kegiatanList.push({
        id: doc.id,
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        location: data.location,
        category: data.category,
        image: data.image,
        status: data.status,
        participants: data.participants || 0,
        maxParticipants: data.maxParticipants,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        createdBy: data.createdBy,
      });
    });

    return kegiatanList;
  } catch (error) {
    console.error("Error getting kegiatan by category:", error);
    throw error;
  }
};

// Get kegiatan by status
export const getKegiatanByStatus = async (
  status: "mendatang" | "berlangsung" | "selesai"
): Promise<Kegiatan[]> => {
  try {
    const q = query(
      collection(db, "kegiatan"),
      where("status", "==", status),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);

    const kegiatanList: Kegiatan[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      kegiatanList.push({
        id: doc.id,
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        location: data.location,
        category: data.category,
        image: data.image,
        status: data.status,
        participants: data.participants || 0,
        maxParticipants: data.maxParticipants,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        createdBy: data.createdBy,
      });
    });

    return kegiatanList;
  } catch (error) {
    console.error("Error getting kegiatan by status:", error);
    throw error;
  }
};

// Get kegiatan by ID
export const getKegiatanById = async (id: string): Promise<Kegiatan | null> => {
  try {
    const docRef = doc(db, "kegiatan", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        location: data.location,
        category: data.category,
        image: data.image,
        status: data.status,
        participants: data.participants || 0,
        maxParticipants: data.maxParticipants,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        createdBy: data.createdBy,
      };
    }

    return null;
  } catch (error) {
    console.error("Error getting kegiatan by id:", error);
    throw error;
  }
};

// Upload kegiatan image
export const uploadKegiatanImage = async (uri: string): Promise<string> => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();

    const filename = `kegiatan/${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);

    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);

    return downloadURL;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error("Gagal mengupload gambar");
  }
};

// Create kegiatan
export const createKegiatan = async (
  kegiatanData: Omit<Kegiatan, "id" | "createdAt" | "updatedAt">
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "kegiatan"), {
      ...kegiatanData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error creating kegiatan:", error);
    throw new Error("Gagal membuat kegiatan");
  }
};

// Update kegiatan
export const updateKegiatan = async (
  id: string,
  kegiatanData: Partial<Kegiatan>
): Promise<void> => {
  try {
    const docRef = doc(db, "kegiatan", id);
    await updateDoc(docRef, {
      ...kegiatanData,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error updating kegiatan:", error);
    throw new Error("Gagal mengupdate kegiatan");
  }
};

// Delete kegiatan
export const deleteKegiatan = async (id: string): Promise<void> => {
  try {
    // Get kegiatan data first to delete image
    const kegiatan = await getKegiatanById(id);

    // Delete image from storage if exists
    if (kegiatan?.image) {
      try {
        const imageRef = ref(storage, kegiatan.image);
        await deleteObject(imageRef);
      } catch (error) {
        console.log("Error deleting image:", error);
      }
    }

    // Delete kegiatan document
    await deleteDoc(doc(db, "kegiatan", id));
  } catch (error) {
    console.error("Error deleting kegiatan:", error);
    throw new Error("Gagal menghapus kegiatan");
  }
};
