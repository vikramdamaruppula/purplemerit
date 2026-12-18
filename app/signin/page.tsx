import { AuthFlowCard, LandingHero } from "@/components/features";
import { LandingHeader } from "@/components/layout";

export default function SignInPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      {/* Blurred Landing Page Backdrop matching Figma Frame 3a */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none blur-[6px] opacity-65"
      >
        <LandingHeader />
        <LandingHero />
      </div>

      {/* Centered Auth Flow Overlay */}
      <div className="fixed inset-0 z-10 flex flex-col items-center justify-center bg-background/45 p-4 backdrop-blur-[2px]">
        <div className="w-full max-w-[420px]">
          <AuthFlowCard intent="signin" />
        </div>
      </div>
    </div>
  );
}
