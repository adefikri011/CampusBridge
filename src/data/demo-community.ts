export type DemoStudent = {
  id: string;
  name: string;
  fullName: string;
  username: string;
  studyProgram: string;
  university: string;
  country: string;
  bio: string;
  primaryLanguage: string;
  otherLanguages: string[];
  interests: string[];
  photoPosition: string;
};

export type DemoCommunityPost = {
  id: string;
  authorId: string;
  activityType: "creative" | "market" | "outdoor" | "language";
  title: string;
  content: string;
  createdAt: string;
  activityAt: string;
  imageUrl: string;
  location: string | null;
};

// UI-only fixtures, not an API response contract.
export const demoStudents: DemoStudent[] = [
  {
    id: "student-nara",
    name: "Nara",
    fullName: "Nara Prameswari",
    username: "@narapram",
    studyProgram: "DKV '23",
    university: "Universitas Indonesia",
    country: "Indonesia",
    bio: "Anak desain yang suka bikin zine, motret, dan ngulik acara kampus.",
    primaryLanguage: "Bahasa Indonesia",
    otherLanguages: ["English"],
    interests: ["Desain", "Fotografi", "Ekraf"],
    photoPosition: "7% 60%",
  },
  {
    id: "student-dimas",
    name: "Dimas",
    fullName: "Dimas Aditya",
    username: "@dimasaditya",
    studyProgram: "Desain Produk '22",
    university: "Universitas Gadjah Mada",
    country: "Indonesia",
    bio: "Suka bikin zine, ilustrasi, dan mencari cerita menarik di sekitar kampus.",
    primaryLanguage: "Bahasa Indonesia",
    otherLanguages: ["English"],
    interests: ["Desain", "Zine", "Ilustrasi"],
    photoPosition: "27% 60%",
  },
  {
    id: "student-citra",
    name: "Citra",
    fullName: "Citra Maheswari",
    username: "@citramaheswari",
    studyProgram: "Ilmu Komunikasi '23",
    university: "Universitas Indonesia",
    country: "Indonesia",
    bio: "Senang membaca, berbagi rekomendasi, dan menemukan tempat nyaman untuk belajar.",
    primaryLanguage: "Bahasa Indonesia",
    otherLanguages: ["English"],
    interests: ["Buku", "Film", "Fotografi"],
    photoPosition: "47% 60%",
  },
  {
    id: "student-raka",
    name: "Raka",
    fullName: "Raka Pratama",
    username: "@rakapratama",
    studyProgram: "Informatika '22",
    university: "Institut Teknologi Bandung",
    country: "Indonesia",
    bio: "Suka olahraga santai dan mencari teman untuk kegiatan setelah kelas.",
    primaryLanguage: "Bahasa Indonesia",
    otherLanguages: ["English"],
    interests: ["Olahraga", "Teknologi", "Musik"],
    photoPosition: "68% 60%",
  },
  {
    id: "student-alya",
    name: "Alya",
    fullName: "Alya Rahman",
    username: "@alyarahman",
    studyProgram: "Psikologi '24",
    university: "Universitas Gadjah Mada",
    country: "Indonesia",
    bio: "Sedang belajar bahasa dan senang bertemu teman baru dari berbagai latar.",
    primaryLanguage: "Bahasa Indonesia",
    otherLanguages: ["English", "Arabic"],
    interests: ["Bahasa", "Budaya", "Kopi"],
    photoPosition: "91% 60%",
  },
];

export const demoCommunityPosts: DemoCommunityPost[] = [
  {
    id: "post-dimas-zine",
    authorId: "student-dimas",
    activityType: "creative",
    title: "Bikin zine bareng",
    content:
      "Lagi bikin zine kecil tentang cerita teman-teman kampus. Ada yang mau ikut kontribusi ilustrasi?",
    createdAt: "2026-12-13T06:55:00.000Z",
    activityAt: "2026-12-15T08:30:00.000Z",
    imageUrl: "/image/demo/campus-friends.jpg",
    location: "Plaza kampus",
  },
  {
    id: "post-citra-reading",
    authorId: "student-citra",
    activityType: "market",
    title: "Jelajah Pasar Kreatif bareng",
    content:
      "Ada yang mau keliling Pasar Kreatif bareng? Kita bisa lihat karya lokal dan cari inspirasi buat project kampus.",
    createdAt: "2026-12-13T06:30:00.000Z",
    activityAt: "2026-12-16T08:00:00.000Z",
    imageUrl: "/image/demo/creative-market.jpg",
    location: "Plaza kampus",
  },
  {
    id: "post-raka-jogging",
    authorId: "student-raka",
    activityType: "outdoor",
    title: "Jogging santai sebelum kelas",
    content:
      "Lagi cari teman jogging santai sebelum kelas. Ada yang mau ikut?",
    createdAt: "2026-12-13T05:45:00.000Z",
    activityAt: "2026-12-14T23:00:00.000Z",
    imageUrl: "/image/demo/campus-friends.jpg",
    location: "Lapangan kampus",
  },
  {
    id: "post-alya-language",
    authorId: "student-alya",
    activityType: "language",
    title: "Latihan bahasa Indonesia bareng",
    content:
      "Lagi latihan bahasa Indonesia. Belajar paling seru kalau saling bantu dan ngobrol santai.",
    createdAt: "2026-12-13T05:10:00.000Z",
    activityAt: "2026-12-15T10:00:00.000Z",
    imageUrl: "/image/demo/campus-friends.jpg",
    location: "Kafe kampus",
  },
];
