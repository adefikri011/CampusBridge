import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Buat akun | CampusBridge",
  description: "Buat akun CampusBridge dan terhubung dengan teman kampus.",
};

export default function RegisterPage() {
  return <AuthScreen mode="register" />;
}
