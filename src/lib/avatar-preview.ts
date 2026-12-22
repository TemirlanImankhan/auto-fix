const PHOTO_EVENT = "autofix:avatar-preview";
let preview: string | null | undefined;

export function updateAvatarPreview(src: string | null) {
  preview = src;
  window.dispatchEvent(new Event(PHOTO_EVENT));
}

export function getAvatarPreview() {
  return preview;
}

export function subscribeAvatarPreview(listener: () => void) {
  window.addEventListener(PHOTO_EVENT, listener);
  return () => window.removeEventListener(PHOTO_EVENT, listener);
}
