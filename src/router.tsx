import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "@/lib/use-translation";
import { routeTree } from "./routeTree.gen";

function NotFoundPage() {
  const t = useTranslation();
  return <main className="mx-auto max-w-xl px-4 py-16">
    <p className="font-mono text-primary">404</p>
    <h1 className="mt-3 font-display text-4xl">{t("Страница не найдена")}</h1>
    <Link to="/" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-primary-fg">{t("На главную")}</Link>
  </main>;
}

export function getRouter() {
  return createRouter({ routeTree, defaultErrorComponent: AppErrorComponent, defaultNotFoundComponent: NotFoundPage });
}
