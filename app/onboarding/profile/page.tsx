"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LandingHero, ProfileCompletionCard } from "@/components/features";
import { LandingHeader } from "@/components/layout";
import { advanceAuthOnboarding } from "@/lib/auth-session";
import { loadCreatorProfile, saveCreatorProfile } from "@/lib/creator-profile";

export default function ProfileOnboardingPage() {
  const router = useRouter();

  useEffect(() => {
    router.prefetch("/onboarding/website");
  }, [router]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      {/* Blurred Landing Page Backdrop matching Figma Frame 3f */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none blur-[6px] opacity-85"
      >
        <LandingHeader />
        <LandingHero />
      </div>

      {/* Centered Profile Completion Card Overlay */}
      <div className="fixed inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto bg-background/45 p-4 backdrop-blur-[2px]">
        <div className="w-full max-w-[420px]">
          <ProfileCompletionCard
            onComplete={(payload) => {
              const existing = loadCreatorProfile();
              saveCreatorProfile({
                ...existing,
                ...payload,
              });
              advanceAuthOnboarding();
              router.push("/onboarding/website");
            }}
          />
        </div>
      </div>
    </div>
  );
}
