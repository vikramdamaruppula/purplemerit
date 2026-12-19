"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { LandingHero } from "./LandingHero";
import type { AuthIntent } from "./auth/AuthFlowCard";
import { LandingHeader } from "@/components/layout";

const AuthModal = dynamic(() =>
  import("./AuthModal").then((module) => module.AuthModal),
);

export function HomeExperience() {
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
      {authOpen && (
        <AuthModal
          open
          intent={authIntent}
          onClose={() => setAuthOpen(false)}
        />
      )}
    </div>
  );
}
