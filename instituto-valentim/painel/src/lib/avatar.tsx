import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const SIGNED_URL_TTL = 60 * 60; // 1h
const REFRESH_MS = 50 * 60 * 1000; // refresh before expiry

/** Resolves a private storage path (students.photo_url) to a signed URL. */
export function useAvatarUrl(path: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!path) {
      setUrl(null);
      return;
    }
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      const { data, error } = await supabase.storage
        .from("avatars")
        .createSignedUrl(path, SIGNED_URL_TTL);
      if (!active) return;
      setUrl(error ? null : data.signedUrl);
      timer = setTimeout(load, REFRESH_MS);
    };
    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [path]);
  return url;
}

const PALETTE = ["bg-primary", "bg-accent", "bg-chart-1", "bg-chart-2", "bg-chart-4"];

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? "") : "";
  return (first + last).toUpperCase();
}

/** Resizes an image file in the browser so avatars stay lightweight (~30-80 KB). */
export async function resizeAvatarImage(file: File, maxSize = 320): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);

    const toBlob = (type: string) =>
      new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
    return (await toBlob("image/webp")) ?? (await toBlob("image/jpeg")) ?? file;
  } finally {
    bitmap.close();
  }
}

/** Round student avatar: photo when available, colored initials otherwise. */
export function StudentAvatar({
  name,
  path,
  className,
}: {
  name: string;
  path?: string | null | undefined;
  className?: string;
}) {
  const url = useAvatarUrl(path);
  const color = PALETTE[(name.charCodeAt(0) || 0) % PALETTE.length];
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className={cn("size-10 shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-primary-foreground",
        color,
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
