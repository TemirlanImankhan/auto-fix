import { useState } from "react";
import { Avatar } from "./avatar";
import { authClient } from "@/lib/auth/client";
import { storeProfilePhoto } from "@/lib/profile-photo";

export function ProfilePhoto({ src, name }: { src: string | null; name: string }) {
  const [preview, setPreview] = useState(src);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setMessage("Выберите JPG, PNG или WebP до 5 МБ."); return;
    }
    setBusy(true); setMessage("");
    try {
      const image = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 96;
      const context = canvas.getContext("2d");
      if (!context) { image.close(); throw new Error("Не удалось обработать фото."); }
      const side = Math.min(image.width, image.height);
      context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 96, 96);
      image.close();
      const photo = canvas.toDataURL("image/jpeg", 0.65);
      const url = await storeProfilePhoto({ data: photo });
      const result = await authClient.updateUser({ image: url });
      if (result.error) throw new Error("Не удалось сохранить фото.");
      setPreview(url); setMessage("Фото сохранено.");
      await authClient.getSession();
    } catch { setMessage("Не удалось сохранить фото. Попробуйте ещё раз."); }
    finally { setBusy(false); }
  }
  return <div className="flex flex-wrap items-center gap-3">
    <Avatar src={preview || src} name={name} className="size-16 text-2xl text-primary" />
    <label className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-border px-3 text-sm hover:bg-surface-2">
      {busy ? "Сохраняем…" : "Загрузить фото"}
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="sr-only" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; void save(file); }} />
    </label>
    {message && <span role="status" className="text-xs text-muted">{message}</span>}
  </div>;
}
