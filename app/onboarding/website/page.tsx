"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { WebsiteCustomizer } from "@/components/features";
import { completeAuthOnboarding } from "@/lib/auth-session";
import { useCreatorProfile } from "@/lib/creator-profile";
import type { AccentThemeId, FontPresetId } from "@/types/theme";

export default function WebsiteOnboardingPage() {
  const router = useRouter();
  const [accent, setAccent] = useState<AccentThemeId>("purple");
  const [font, setFont] = useState<FontPresetId>("geist");
  const profile = useCreatorProfile();

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
  }, [accent]);

  useEffect(() => {
    document.documentElement.setAttribute("data-font", font);
  }, [font]);

  return (
    <div className="min-h-screen bg-background px-5 py-5 sm:px-8">
      <div className="mx-auto max-w-[1160px]">
        <WebsiteCustomizer
          accent={accent}
          font={font}
          profile={profile}
          onChangeAccent={setAccent}
          onChangeFont={setFont}
          onComplete={() => {
            completeAuthOnboarding();
            router.push("/bookings");
          }}
          onSkip={() => {
            completeAuthOnboarding();
            router.push("/studio");
          }}
        />
      </div>
    </div>
  );
}
