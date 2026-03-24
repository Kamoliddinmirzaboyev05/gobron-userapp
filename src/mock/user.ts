export interface User {
  id: string;
  username: string;
  fullName: string;
  firstName: string;
  lastName: string;
  password: string;
  avatar: string | null;
  createdAt: string;
  totalBookings: number;
  completedBookings: number;
}

export const MOCK_USERS: User[] = [
  {
    id: "user-1",
    username: "jasur",
    fullName: "Jasur Toshmatov",
    firstName: "Jasur",
    lastName: "Toshmatov",
    password: "123456",
    avatar: null,
    createdAt: "2026-01-15",
    totalBookings: 14,
    completedBookings: 11,
  },
];
