import { api } from "@/services/api";
import type { User } from "@/types";

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export const authService = {
  register: (name: string, email: string, password: string) =>
    api.post<TokenPair>("/auth/register", { name, email, password }).then((r) => r.data),

  login: (email: string, password: string) =>
    api.post<TokenPair>("/auth/login", { email, password }).then((r) => r.data),

  me: () => api.get<User>("/auth/me").then((r) => r.data),

  forgotPassword: (email: string) =>
    api
      .post<{ detail: string; dev_reset_token?: string; dev_reset_url?: string }>("/auth/forgot-password", {
        email,
      })
      .then((r) => r.data),

  resetPassword: (token: string, new_password: string) =>
    api.post("/auth/reset-password", { token, new_password }).then((r) => r.data),

  logout: () => api.post("/auth/logout").catch(() => undefined),
};
