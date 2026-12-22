import { useTranslation } from "@/lib/use-translation";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({ component: AboutPage });
function AboutPage() {
  const t = useTranslation();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{t("AutoFix AI · о проекте")}</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight">{t("Система предварительной диагностики автомобиля")}</h1>
      <p className="mt-4 leading-7 text-muted">{t("AutoFix AI — приложение для владельцев автомобилей: оно помогает вести гараж и историю обслуживания, а также предварительно оценивать возможные причины отмеченных симптомов.")}</p>
      <h2 className="mt-8 font-display text-2xl">{t("Что доступно")}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted"><li>{t("Регистрация и вход по email и паролю.")}</li><li>{t("Приватный гараж автомобилей с добавлением, редактированием и удалением записей.")}</li><li>{t("Диагностическая анкета, результаты, локальное объяснение и личная история.")}</li><li>{t("Серверные запросы проверяют сессию и привязывают данные к вошедшему пользователю.")}</li></ul>
      <h2 className="mt-8 font-display text-2xl">{t("Научное ограничение")}</h2>
      <p className="mt-3 text-sm leading-6 text-muted">{t("Текущая версия использует демонстрационный синтетический набор данных и не была валидирована на реальных сервисных записях. Значения в сравнении моделей не следует выдавать за реальные результаты испытаний. Для дипломной версии нужны открытый размеченный датасет, фиксированное разделение train/test и воспроизводимые метрики по классам.")}</p>
      <Link to="/research" className="mt-6 inline-flex min-h-11 items-center text-sm text-primary hover:underline">{t("Методика и ограничения →")}</Link>
    </div>
  );
}
