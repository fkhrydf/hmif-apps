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

export interface News {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  image: string;
  category: string;
  author: string;
  authorId: string;
  views: number;
  createdAt: Date;
  updatedAt: Date;
  published: boolean;
}

export const NEWS_CATEGORIES = [
  "Akademik",
  "Kemahasiswaan",
  "Prestasi",
  "Event",
  "Pengumuman",
  "Lainnya",
];

// Get all news
export const getAllNews = async (): Promise<News[]> => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, "news"), orderBy("createdAt", "desc"))
    );

    const newsList: News[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      newsList.push({
        id: doc.id,
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        image: data.image,
        category: data.category,
        author: data.author,
        authorId: data.authorId,
        views: data.views || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        published: data.published ?? true,
      });
    });

    return newsList;
  } catch (error) {
    console.error("Error getting news:", error);
    throw new Error("Gagal memuat berita");
  }
};

// Get news by category
export const getNewsByCategory = async (category: string): Promise<News[]> => {
  try {
    const querySnapshot = await getDocs(
      query(
        collection(db, "news"),
        where("category", "==", category),
        orderBy("createdAt", "desc")
      )
    );

    const newsList: News[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      newsList.push({
        id: doc.id,
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        image: data.image,
        category: data.category,
        author: data.author,
        authorId: data.authorId,
        views: data.views || 0,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        published: data.published ?? true,
      });
    });

    return newsList;
  } catch (error) {
    console.error("Error getting news by category:", error);
    throw new Error("Gagal memuat berita");
  }
};

// Get single news
export const getNewsById = async (id: string): Promise<News | null> => {
  try {
    const docRef = doc(db, "news", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();

      // Increment views
      await updateDoc(docRef, {
        views: (data.views || 0) + 1,
      });

      return {
        id: docSnap.id,
        title: data.title,
        content: data.content,
        excerpt: data.excerpt,
        image: data.image,
        category: data.category,
        author: data.author,
        authorId: data.authorId,
        views: (data.views || 0) + 1,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        published: data.published ?? true,
      };
    }

    return null;
  } catch (error) {
    console.error("Error getting news:", error);
    throw new Error("Gagal memuat berita");
  }
};

// Upload image
export const uploadNewsImage = async (uri: string): Promise<string> => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = `news/${Date.now()}.jpg`;
    const storageRef = ref(storage, filename);

    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);

    return downloadURL;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error("Gagal mengunggah gambar");
  }
};

// Create news
export const createNews = async (
  newsData: Omit<News, "id" | "views" | "createdAt" | "updatedAt">
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "news"), {
      ...newsData,
      views: 0,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return docRef.id;
  } catch (error) {
    console.error("Error creating news:", error);
    throw new Error("Gagal membuat berita");
  }
};

// Update news
export const updateNews = async (
  id: string,
  newsData: Partial<Omit<News, "id" | "createdAt" | "views">>
): Promise<void> => {
  try {
    const docRef = doc(db, "news", id);
    await updateDoc(docRef, {
      ...newsData,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error updating news:", error);
    throw new Error("Gagal mengupdate berita");
  }
};

// Delete news
export const deleteNews = async (id: string): Promise<void> => {
  try {
    // Get news data first to delete image
    const newsDoc = await getDoc(doc(db, "news", id));
    if (newsDoc.exists()) {
      const newsData = newsDoc.data();
      if (newsData.image) {
        try {
          const imageRef = ref(storage, newsData.image);
          await deleteObject(imageRef);
        } catch (error) {
          console.log("Image already deleted or doesn't exist");
        }
      }
    }

    await deleteDoc(doc(db, "news", id));
  } catch (error) {
    console.error("Error deleting news:", error);
    throw new Error("Gagal menghapus berita");
  }
};
