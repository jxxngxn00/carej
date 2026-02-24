import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (user) =>
        set({
          isAuthenticated: true,
          user: user ?? null,
        }),
      logout: () =>
        set({
          isAuthenticated: false,
          user: null,
        }),
    }),
    {
      name: "carej-auth",
    }
  )
);

export default useAuthStore;

