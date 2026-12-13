import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Atur kata sandi baru | CampusBridge",
  description: "Atur ulang kata sandi akun CampusBridge.",
};

export default function UpdatePasswordPage() {
  return <AuthScreen mode="update-password" />;
}
