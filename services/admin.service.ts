import { db } from "@/config/firebase";
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

export interface DashboardStats {
  totalUsers: number;
  totalKegiatan: number;
  totalNews: number;
  totalAdmins: number;
  upcomingEvents: number;
  publishedNews: number;
}

export interface RecentActivity {
  id: string;
  type: "user" | "kegiatan" | "news";
  action: string;
  description: string;
  timestamp: Date;
  user?: string;
}

export interface UserData {
  uid: string;
  name: string;
  email: string;
  nim?: string;
  department?: string;
  angkatan?: string;
  role: "user" | "admin";
  photoURL?: string | null;
  createdAt: Date;
}

// Get dashboard statistics
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    // Get total users
    const usersSnapshot = await getDocs(collection(db, "users"));
    const totalUsers = usersSnapshot.size;

    // Count admins
    const adminQuery = query(
      collection(db, "users"),
      where("role", "==", "admin")
    );
    const adminSnapshot = await getDocs(adminQuery);
    const totalAdmins = adminSnapshot.size;

    // Get total kegiatan
    const kegiatanSnapshot = await getDocs(collection(db, "kegiatan"));
    const totalKegiatan = kegiatanSnapshot.size;

    // Count upcoming events
    const upcomingQuery = query(
      collection(db, "kegiatan"),
      where("status", "in", ["mendatang", "berlangsung"])
    );
    const upcomingSnapshot = await getDocs(upcomingQuery);
    const upcomingEvents = upcomingSnapshot.size;

    // Get total news
    const newsSnapshot = await getDocs(collection(db, "news"));
    const totalNews = newsSnapshot.size;

    // Count published news
    const publishedQuery = query(
      collection(db, "news"),
      where("published", "==", true)
    );
    const publishedSnapshot = await getDocs(publishedQuery);
    const publishedNews = publishedSnapshot.size;

    return {
      totalUsers,
      totalKegiatan,
      totalNews,
      totalAdmins,
      upcomingEvents,
      publishedNews,
    };
  } catch (error) {
    console.error("Error getting dashboard stats:", error);
    throw new Error("Gagal memuat statistik");
  }
};

// Get all users
export const getAllUsers = async (): Promise<UserData[]> => {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, "users"), orderBy("createdAt", "desc"))
    );

    const users: UserData[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      users.push({
        uid: doc.id,
        name: data.name,
        email: data.email,
        nim: data.nim,
        department: data.department,
        angkatan: data.angkatan,
        role: data.role,
        photoURL: data.photoURL,
        createdAt: data.createdAt?.toDate() || new Date(),
      });
    });

    return users;
  } catch (error) {
    console.error("Error getting users:", error);
    throw new Error("Gagal memuat data pengguna");
  }
};

// Update user role
export const updateUserRole = async (
  userId: string,
  newRole: "user" | "admin"
): Promise<void> => {
  try {
    await updateDoc(doc(db, "users", userId), {
      role: newRole,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error("Error updating user role:", error);
    throw new Error("Gagal mengubah role pengguna");
  }
};

// Get recent activity (mock for now - can be enhanced with actual activity tracking)
export const getRecentActivity = async (): Promise<RecentActivity[]> => {
  try {
    const activities: RecentActivity[] = [];

    // Get recent users (last 5)
    const recentUsersQuery = query(
      collection(db, "users"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const recentUsers = await getDocs(recentUsersQuery);

    recentUsers.forEach((doc) => {
      const data = doc.data();
      activities.push({
        id: `user-${doc.id}`,
        type: "user",
        action: "Pendaftaran Baru",
        description: `${data.name} bergabung dengan HMIF`,
        timestamp: data.createdAt?.toDate() || new Date(),
        user: data.name,
      });
    });

    // Get recent kegiatan (last 5)
    const recentKegiatanQuery = query(
      collection(db, "kegiatan"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const recentKegiatan = await getDocs(recentKegiatanQuery);

    recentKegiatan.forEach((doc) => {
      const data = doc.data();
      activities.push({
        id: `kegiatan-${doc.id}`,
        type: "kegiatan",
        action: "Kegiatan Baru",
        description: data.title,
        timestamp: data.createdAt?.toDate() || new Date(),
      });
    });

    // Get recent news (last 5)
    const recentNewsQuery = query(
      collection(db, "news"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const recentNews = await getDocs(recentNewsQuery);

    recentNews.forEach((doc) => {
      const data = doc.data();
      activities.push({
        id: `news-${doc.id}`,
        type: "news",
        action: "Berita Baru",
        description: data.title,
        timestamp: data.createdAt?.toDate() || new Date(),
        user: data.author,
      });
    });

    // Sort by timestamp
    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Return top 15 activities
    return activities.slice(0, 15);
  } catch (error) {
    console.error("Error getting recent activity:", error);
    throw new Error("Gagal memuat aktivitas terbaru");
  }
};

// Get user by angkatan
export const getUsersByAngkatan = async (
  angkatan: string
): Promise<UserData[]> => {
  try {
    const q = query(
      collection(db, "users"),
      where("angkatan", "==", angkatan),
      orderBy("name", "asc")
    );

    const querySnapshot = await getDocs(q);
    const users: UserData[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      users.push({
        uid: doc.id,
        name: data.name,
        email: data.email,
        nim: data.nim,
        department: data.department,
        angkatan: data.angkatan,
        role: data.role,
        photoURL: data.photoURL,
        createdAt: data.createdAt?.toDate() || new Date(),
      });
    });

    return users;
  } catch (error) {
    console.error("Error getting users by angkatan:", error);
    throw new Error("Gagal memuat data mahasiswa");
  }
};
