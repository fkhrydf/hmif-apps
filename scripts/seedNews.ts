import { addDoc, collection } from "firebase/firestore";
import { db } from "../config/firebase";

const seedNews = async () => {
  const newsData = [
    {
      title: "Pelantikan Pengurus HMIF Periode 2024/2025",
      content:
        "Selamat kepada pengurus HMIF periode 2024/2025 yang telah dilantik. Semoga dapat menjalankan amanah dengan baik dan membawa HMIF ke arah yang lebih baik.",
      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
      category: "pengumuman",
      author: "Admin HMIF",
      publishedAt: new Date().toISOString(),
      views: 156,
      featured: true,
    },
    {
      title: "Workshop UI/UX Design untuk Pemula",
      content:
        "HMIF akan mengadakan workshop UI/UX Design untuk pemula. Workshop ini akan membahas fundamental design, tools, dan best practices dalam membuat interface yang user-friendly.",
      image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800",
      category: "berita",
      author: "Divisi Acara",
      publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      views: 89,
      featured: false,
    },
    {
      title: "Tips Lolos Interview Magang IT",
      content:
        "Berikut adalah beberapa tips yang bisa membantu kalian dalam menghadapi interview magang di perusahaan IT. Persiapkan diri dengan baik!",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800",
      category: "info",
      author: "Divisi Riset",
      publishedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      views: 234,
      featured: false,
    },
  ];

  try {
    for (const news of newsData) {
      await addDoc(collection(db, "news"), news);
      console.log("Added:", news.title);
    }
    console.log("✅ News seeded successfully!");
  } catch (error) {
    console.error("Error seeding news:", error);
  }
};

// Uncomment to run
// seedNews();

export default seedNews;
