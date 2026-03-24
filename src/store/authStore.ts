import { create } from "zustand";
import { User, MOCK_USERS } from "@/src/mock/user";

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  users: User[];
  login: (user: User) => void;
  logout: () => void;
  registerUser: (fullName: string, username: string, password: string) => { success: boolean; error?: string };
  loginWithCredentials: (username: string, password: string) => { success: boolean; error?: string };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoggedIn: false,
  users: [...MOCK_USERS],

  login: (user) => set({ user, isLoggedIn: true }),

  logout: () => set({ user: null, isLoggedIn: false }),

  loginWithCredentials: (username, password) => {
    const { users, login } = get();
    const found = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.password === password
    );
    if (!found) {
      return { success: false, error: "Login yoki parol noto'g'ri" };
    }
    login(found);
    return { success: true };
  },

  registerUser: (fullName, username, password) => {
    const { users } = get();
    const trimmedUsername = username.trim().toLowerCase();

    if (!fullName.trim() || !username.trim() || !password.trim()) {
      return { success: false, error: "Barcha maydonlarni to'ldiring" };
    }
    if (password.length < 6) {
      return { success: false, error: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" };
    }
    if (users.find((u) => u.username.toLowerCase() === trimmedUsername)) {
      return { success: false, error: "Bu login allaqachon band" };
    }

    const nameParts = fullName.trim().split(" ");
    const firstName = nameParts[0] ?? fullName.trim();
    const lastName = nameParts.slice(1).join(" ") || "";

    const newUser: User = {
      id: `user-${Date.now()}`,
      username: trimmedUsername,
      fullName: fullName.trim(),
      firstName,
      lastName,
      password,
      avatar: null,
      createdAt: new Date().toISOString().split("T")[0],
      totalBookings: 0,
      completedBookings: 0,
    };

    set((state) => ({ users: [...state.users, newUser] }));
    get().login(newUser);
    return { success: true };
  },
}));
