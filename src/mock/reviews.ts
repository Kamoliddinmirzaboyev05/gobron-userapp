export interface Review {
  id: string;
  fieldId: string;
  userId: string;
  userName: string;
  userInitials: string;
  rating: number;
  comment: string;
  date: string;
  likes: number;
}

export const MOCK_REVIEWS: Review[] = [
  {
    id: "r1",
    fieldId: "field-1",
    userId: "u1",
    userName: "Jasur Toshmatov",
    userInitials: "JT",
    rating: 5,
    comment: "Zo'r maydon! Qoplaması mukammal, chiroqlar kuchli. Albatta qaytib kelamiz.",
    date: "2026-03-18",
    likes: 12,
  },
  {
    id: "r2",
    fieldId: "field-1",
    userId: "u2",
    userName: "Bobur Xasanov",
    userInitials: "BX",
    rating: 4,
    comment: "Juda yaxshi joy, faqat kiyinish xonasi biroz kichik. Umumiy tarzda 4 yulduz.",
    date: "2026-03-15",
    likes: 8,
  },
  {
    id: "r3",
    fieldId: "field-1",
    userId: "u3",
    userName: "Sardor Aliyev",
    userInitials: "SA",
    rating: 5,
    comment: "Narxi adolatli, maydon katta va sifatli. Parking ham qulay.",
    date: "2026-03-10",
    likes: 5,
  },
  {
    id: "r4",
    fieldId: "field-2",
    userId: "u4",
    userName: "Dilshod Rahimov",
    userInitials: "DR",
    rating: 4,
    comment: "Kafe ham bor, do'stlar bilan kelganda juda qulay. Maydon sifati yaxshi.",
    date: "2026-03-14",
    likes: 6,
  },
  {
    id: "r5",
    fieldId: "field-2",
    userId: "u5",
    userName: "Akbar Normatov",
    userInitials: "AN",
    rating: 5,
    comment: "Ish vaqtlari qulay, band qilish oson. Xodimlar ham muomilali.",
    date: "2026-03-12",
    likes: 9,
  },
  {
    id: "r6",
    fieldId: "field-3",
    userId: "u6",
    userName: "Firdavs Qodirov",
    userInitials: "FQ",
    rating: 5,
    comment: "Toshkentdagi eng yaxshi maydon! Premium qoplama, video monitoring bor. Narxi biroz balandroq lekin arziydigan.",
    date: "2026-03-20",
    likes: 21,
  },
  {
    id: "r7",
    fieldId: "field-3",
    userId: "u7",
    userName: "Ulugbek Mirzayev",
    userInitials: "UM",
    rating: 5,
    comment: "Har doim shu yerda o'ynaymiz. Maydon har vaqt toza va sifatli.",
    date: "2026-03-17",
    likes: 15,
  },
  {
    id: "r8",
    fieldId: "field-4",
    userId: "u8",
    userName: "Mansur Ergashev",
    userInitials: "ME",
    rating: 4,
    comment: "Narxi past, sifati yaxshi. Kichik joylar uchun ideal variant.",
    date: "2026-03-16",
    likes: 4,
  },
];

export function getFieldReviews(fieldId: string): Review[] {
  return MOCK_REVIEWS.filter((r) => r.fieldId === fieldId);
}
