import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";

export const metadata: Metadata = {
  title: "Masuk | CampusBridge",
  description: "Masuk ke komunitas CampusBridge.",
};

export default function LoginPage() {
  return <AuthScreen mode="login" />;
}
