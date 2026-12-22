import { useState } from "react";

export function Avatar({ src, name, className = "size-8" }: { src?: string | null; name?: string | null; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const initial = (name?.trim() || "A").charAt(0).toLocaleUpperCase();
  return <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-2 font-medium text-fg ${className}`}>
    {src && failedSrc !== src ? <img src={src} alt="" className="h-full w-full object-cover" onError={() => setFailedSrc(src)} /> : initial}
  </span>;
}
