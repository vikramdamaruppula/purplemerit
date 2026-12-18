"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertTriangleIcon,
  Button,
  Card,
  ImageIcon,
  Input,
  PlusIcon,
  UserIcon,
} from "@/components/ui";
import { cn } from "@/lib/cn";

const RESERVED_USERNAMES = new Set(["admin", "taken", "root", "creators"]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

export interface ProfileCompletionPayload {
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl: string | null;
}

export interface ProfileCompletionCardProps {
  defaultFirstName?: string;
  defaultLastName?: string;
  defaultUsername?: string;
  onComplete?: (payload: ProfileCompletionPayload) => void;
  className?: string;
}

function buildUsernameSuggestions(
  firstName: string,
  lastName: string,
  currentUsername: string,
): string[] {
  const first = firstName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const last = lastName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const base = first || currentUsername || "creator";

  const candidates = [
    last ? `${base}.${last}` : `${base}.official`,
    last ? `${base}_${last[0]}` : `${base}_studio`,
    `its${base}`,
  ];

  return candidates.filter((item) => !RESERVED_USERNAMES.has(item));
}

async function renderCroppedAvatar(dataUrl: string, zoom: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 360;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      const scale = Math.max(size / img.width, size / img.height) * zoom;
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = (size - drawW) / 2;
      const dy = (size - drawH) / 2;

      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, dx, dy, drawW, drawH);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Figma Screen 3f — Profile Completion (Creator) — PRO-001 / PRO-002,
 * including inline Crop Photo step and fallback validation states.
 */
export function ProfileCompletionCard({
  defaultFirstName = "",
  defaultLastName = "",
  defaultUsername = "",
  onComplete,
  className,
}: ProfileCompletionCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(defaultFirstName);
  const [lastName, setLastName] = useState(defaultLastName);
  const [username, setUsername] = useState(defaultUsername);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [pendingPhotoUrl, setPendingPhotoUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [isCropping, setIsCropping] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);

  const [photoError, setPhotoError] = useState<string | undefined>();
  const [usernameError, setUsernameError] = useState<string | undefined>();

  const sanitizedUsername = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");

  const usernameSuggestions = useMemo(
    () => buildUsernameSuggestions(firstName, lastName, sanitizedUsername),
    [firstName, lastName, sanitizedUsername],
  );

  const hasFieldsFilled =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    sanitizedUsername.length >= 3;

  const canAttemptContinue = hasFieldsFilled && !photoError && !usernameError;

  const handleOpenPicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_AVATAR_BYTES) {
      setUploadFailed(false);
      setIsCropping(false);
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setUploadFailed(false);
      setIsCropping(false);
      setPhotoError("Please use a PNG or JPG image under 5MB.");
      return;
    }

    setPhotoError(undefined);
    setUploadFailed(false);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPendingPhotoUrl(reader.result);
        setZoom(1.1);
        setIsCropping(true);
      } else {
        setIsCropping(false);
        setUploadFailed(true);
      }
    };
    reader.onerror = () => {
      setIsCropping(false);
      setUploadFailed(true);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCrop = async () => {
    if (pendingPhotoUrl) {
      const cropped = await renderCroppedAvatar(pendingPhotoUrl, zoom);
      setAvatarUrl(cropped);
    }
    setPendingPhotoUrl(null);
    setIsCropping(false);
    setUploadFailed(false);
    setPhotoError(undefined);
  };

  const handleCancelCrop = () => {
    setPendingPhotoUrl(null);
    setIsCropping(false);
    setUploadFailed(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!avatarUrl) {
      setPhotoError("A profile photo is required");
      return;
    }

    if (RESERVED_USERNAMES.has(sanitizedUsername)) {
      setUsernameError("This username is already taken.");
      return;
    }

    if (sanitizedUsername.length < 3) {
      setUsernameError("Username must be at least 3 characters.");
      return;
    }

    setPhotoError(undefined);
    setUsernameError(undefined);
    onComplete?.({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: sanitizedUsername,
      avatarUrl,
    });
  };

  if (uploadFailed) {
    return (
      <Card
        variant="elevated"
        padding="lg"
        className={cn("w-full max-w-[420px] p-7", className)}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Retry profile photo upload"
        />

        <div className="text-center">
          <h2 className="text-[18px] font-semibold tracking-tight text-text-primary">
            Upload failed
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            Check your connection and try again.
          </p>
        </div>

        <div className="mt-5 flex aspect-square w-full flex-col items-center justify-center gap-2.5 rounded-[var(--radius-lg)] bg-surface-muted">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-text-secondary shadow-[var(--shadow-xs)]">
            <AlertTriangleIcon className="h-5 w-5" />
          </div>
          <span className="text-xs font-medium text-text-secondary">
            Upload failed
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="ghost" size="lg" onClick={handleCancelCrop}>
            Cancel
          </Button>
          <Button variant="primary" size="lg" onClick={handleOpenPicker}>
            Try Again
          </Button>
        </div>
      </Card>
    );
  }

  if (isCropping && pendingPhotoUrl) {
    return (
      <Card
        variant="elevated"
        padding="lg"
        className={cn("w-full max-w-[420px] p-7", className)}
      >
        <div className="text-center">
          <h2 className="text-[18px] font-semibold tracking-tight text-text-primary">
            Crop your photo
          </h2>
          <p className="mt-1 text-xs text-text-muted">
            For best results, use a PNG or JPG image at least 300 × 300px.
          </p>
        </div>

        {/* Square Crop Canvas with Circular Guide */}
        <div className="relative mt-5 aspect-square w-full overflow-hidden rounded-[var(--radius-lg)] bg-surface-dark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pendingPhotoUrl}
            alt="Avatar crop preview"
            onError={() => {
              setPendingPhotoUrl(null);
              setIsCropping(false);
              setUploadFailed(true);
            }}
            className="h-full w-full object-cover transition-transform duration-100"
            style={{ transform: `scale(${zoom})` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35"
          >
            <div className="h-[74%] w-[74%] rounded-full border-2 border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="mt-4 flex items-center gap-3">
          <ImageIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
          <input
            type="range"
            aria-label="Zoom photo"
            min={1}
            max={2.4}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-1 w-full cursor-pointer accent-surface-dark"
          />
          <ImageIcon className="h-4 w-4 shrink-0 text-text-secondary" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="ghost" size="lg" onClick={handleCancelCrop}>
            Cancel
          </Button>
          <Button variant="primary" size="lg" onClick={handleSaveCrop}>
            Save Photo
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card
      variant="elevated"
      padding="lg"
      className={cn("w-full max-w-[420px] p-7", className)}
    >
      <div className="text-center">
        <h1 className="text-[20px] font-bold tracking-tight text-text-primary">
          Complete your profile
        </h1>
        <p className="mt-1 text-[13px] text-text-muted">
          This is how fans will see you.
        </p>
      </div>

      {/* Avatar Upload Area */}
      <div className="mt-6 flex flex-col items-center">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload profile photo"
        />

        <div className="relative">
          <button
            type="button"
            onClick={handleOpenPicker}
            aria-label={avatarUrl ? "Replace profile photo" : "Add profile photo"}
            className={cn(
              "flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border transition-colors cursor-pointer",
              photoError
                ? "border-2 border-error-border bg-surface-placeholder/65 text-text-secondary"
                : "border-border-surface bg-surface-placeholder/65 text-text-secondary hover:bg-surface-placeholder",
            )}
          >
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarUrl}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserIcon className="h-8 w-8 stroke-[1.5]" />
            )}
          </button>

          {!avatarUrl && (
            <button
              type="button"
              onClick={handleOpenPicker}
              aria-label="Upload photo"
              className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-surface-dark text-text-on-dark cursor-pointer"
            >
              <PlusIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {avatarUrl && (
          <button
            type="button"
            onClick={handleOpenPicker}
            className="mt-2.5 text-xs font-medium text-text-secondary underline underline-offset-2 hover:text-text-primary cursor-pointer"
          >
            Replace Photo
          </button>
        )}

        {photoError && (
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-xs text-error-strong">
            <AlertTriangleIcon className="h-3.5 w-3.5 shrink-0 text-text-secondary" />
            <span>{photoError}</span>
          </p>
        )}
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-3.5">
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="profile-first-name"
            label="First Name"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            autoComplete="given-name"
          />
          <Input
            id="profile-last-name"
            label="Last Name"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            autoComplete="family-name"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Input
            id="profile-username"
            label="Username"
            placeholder="Choose a username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (usernameError) setUsernameError(undefined);
            }}
            error={usernameError}
            autoComplete="username"
          />

          {usernameError && usernameSuggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-text-muted">Try:</span>
              {usernameSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setUsername(suggestion);
                    setUsernameError(undefined);
                  }}
                  className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-text-secondary transition-colors hover:bg-surface-placeholder/60 hover:text-text-primary cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-text-muted">
          creators.app/{sanitizedUsername || "username"}
        </p>

        <Button
          type="submit"
          variant={avatarUrl ? "brand" : "primary"}
          size="lg"
          fullWidth
          disabled={!canAttemptContinue}
          className="mt-1"
        >
          Continue
        </Button>
      </form>
    </Card>
  );
}
