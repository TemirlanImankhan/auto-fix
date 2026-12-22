import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/use-translation";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { syncOfflineDiagnoses } from "@/lib/data";
import { getAutoFixDesktopBridge, type AutoFixDesktopBridge } from "@/lib/desktop-bridge";

export function DesktopOfflineSync() {
  const t = useTranslation();
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? null;
  const [bridge, setBridge] = useState<AutoFixDesktopBridge | null>(null);
  const [online, setOnline] = useState(false);
  const [pending, setPending] = useState(0);
  const [synced, setSynced] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setBridge(getAutoFixDesktopBridge());
    setOnline(navigator.onLine);
    const updateOnline = () => setOnline(navigator.onLine);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    if (!bridge) return;
    const activeBridge = bridge;
    let cancelled = false;
    async function syncPending() {
      try {
        const initial = await activeBridge.listOfflineDiagnoses();
        if (cancelled) return;
        setPending(initial.length);
        setHasError(false);
        if (!online || isPending || !userId || initial.length === 0) return;
        setBusy(true);
        let count = 0;
        while (!cancelled) {
          const batch = (await activeBridge.listOfflineDiagnoses()).slice(0, 20);
          if (batch.length === 0) break;
          const result = await syncOfflineDiagnoses({
            data: {
              reports: batch.map((report) => ({
                syncId: report.id,
                createdAt: report.createdAt,
                input: report.input,
              })),
            },
          });
          await activeBridge.removeOfflineDiagnoses(result.map((report) => report.syncId));
          count += result.length;
          setPending((value) => Math.max(0, value - result.length));
        }
        if (!cancelled && count > 0) setSynced((value) => value + count);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setBusy(false);
      }
    }
    void syncPending();
    return () => {
      cancelled = true;
    };
  }, [bridge, online, isPending, userId, retry]);

  if (!bridge || (pending === 0 && synced === 0 && !hasError)) return null;

  return (
    <aside className="mx-auto mt-3 flex w-[min(100%-2rem,80rem)] flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
      <div>
        {pending > 0 ? <p>{t("Офлайн-отчёты на этом устройстве:")} {pending}</p> : null}
        {synced > 0 ? <p role="status">{t("Синхронизировано отчётов:")} {synced}</p> : null}
        {!user && !isPending && pending > 0 ? <p className="mt-1 text-xs text-muted">{t("Войдите в аккаунт, чтобы перенести отчёты в историю сайта.")}</p> : null}
        {hasError ? <p role="alert" className="mt-1 text-xs text-danger">{t("Не удалось синхронизировать офлайн-отчёты. Они остаются на устройстве.")}</p> : null}
        {busy ? <p className="mt-1 text-xs text-muted">{t("Синхронизируем офлайн-отчёты…")}</p> : null}
      </div>
      {hasError && online && userId ? (
        <Button type="button" variant="outline" size="sm" onClick={() => setRetry((value) => value + 1)}>
          {t("Повторить синхронизацию")}
        </Button>
      ) : null}
    </aside>
  );
}
