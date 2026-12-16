export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "customer" | "staf" | "vendor";
  customer?: {
    id_customer: string;
    no_hp: string;
    id_role_customer: string;
  } | null;
}

export interface AuthResponse {
  message?: string;
  token?: string;
  user: AuthUser;
}