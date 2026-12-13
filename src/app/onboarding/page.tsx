import type { Metadata } from "next";
import { OnboardingScreen } from "@/components/onboarding/onboarding-screen";

export const metadata: Metadata = {
  title: "Onboarding | CampusBridge",
  description: "Lengkapi profil untuk mulai terhubung di CampusBridge.",
};

export default function OnboardingPage() {
  return <OnboardingScreen />;
}
