import { useEffect, useState } from "react";
import { getAvatarPreview, subscribeAvatarPreview } from "@/lib/avatar-preview";

export function Avatar({ src, name, className = "size-8" }: { src?: string | null; name?: string | null; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [, refresh] = useState(0);
  useEffect(() => subscribeAvatarPreview(() => refresh((n) => n + 1)), []);
  const preview = getAvatarPreview();
  const imageSrc = preview === undefined ? src : preview;
  const initial = (name?.trim() || "A").charAt(0).toLocaleUpperCase();
  return <span className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-2 font-medium text-fg ${className}`}>
    {imageSrc && failedSrc !== imageSrc ? <img key={imageSrc} src={imageSrc} alt="" className="absolute inset-0 block h-full w-full object-cover" onError={() => setFailedSrc(imageSrc)} /> : initial}
  </span>;
}
