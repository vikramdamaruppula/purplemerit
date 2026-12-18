"use client";

import { useState } from "react";
import { AuthModal, LandingHero, type AuthIntent } from "@/components/features";
import { LandingHeader } from "@/components/layout";

export default function HomePage() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState<AuthIntent>("signin");

  const openAuth = (intent: AuthIntent) => {
    setAuthIntent(intent);
    setAuthOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <LandingHeader
        onSignInClick={() => openAuth("signin")}
        onCtaClick={() => openAuth("signup")}
      />

      <main className="flex-1">
        <LandingHero
          onPrimaryCta={() => openAuth("signup")}
          onSecondaryCta={() => {
            document
              .getElementById("features")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </main>

      <AuthModal
        open={authOpen}
        intent={authIntent}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
