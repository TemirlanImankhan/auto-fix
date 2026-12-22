import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, MessageSquareText } from "lucide-react";
import { Gauge } from "@/components/gauge";
import { Button } from "@/components/ui/button";
import { SYMPTOMS, faultById } from "@/lib/ml/taxonomy";
import { lookupObdCode } from "@/lib/ml/obd";
import { explainDiagnosis } from "@/lib/ml/explanation";
import { getDiagnosis, type StoredDiagnosis } from "@/lib/data";
import { ProtectedPage } from "@/components/protected-page";
import { useTranslation } from "@/lib/use-translation";
import { useSettings } from "@/lib/settings";
import { localizedFault, localizedFaultLabel } from "@/lib/ml/localized-faults";

export const Route = createFileRoute("/result/$id")({ component: () => <ProtectedPage><ResultPage /></ProtectedPage> });
function ResultPage() {
  const t = useTranslation();
  const { settings: { language } } = useSettings();
  const { id } = Route.useParams();
  const [row, setRow] = useState<StoredDiagnosis | null>(null);
  const [ready, setReady] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  useEffect(() => { void getDiagnosis({ data: Number(id) }).then(setRow).catch(() => setRow(null)).finally(() => setReady(true)); }, [id]);
  if (!ready) return <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">{t("Загружаем результат…")}</div>;
  if (!row) return <div className="mx-auto max-w-2xl px-4 py-12 text-center"><h1 className="font-display text-3xl">{t("Результат не найден")}</h1><p className="mt-2 text-sm text-muted">{t("Запись отсутствует или принадлежит другому аккаунту.")}</p><Link to="/history" className="mt-4 inline-block text-sm text-primary">{t("К истории диагностик")}</Link></div>;
  const active = SYMPTOMS.filter((s) => row.input[s.id]).map((s) => s.label);
  const obdCodes = row.input.obdCodes ?? [];
  const chatPrompt = [t("Объясни результат диагностики и предложи безопасные следующие шаги."), explainDiagnosis(row.result.winner, active, language), obdCodes.length ? `OBD-II: ${obdCodes.join(", ")}` : ""].filter(Boolean).join("\n");
  const chatUrl = new URL("https://chatgpt.com/");
  chatUrl.searchParams.set("q", chatPrompt);
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-10">
      <Link to="/history" className="inline-flex min-h-10 items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft className="size-4"/>{t("История диагностик")}</Link>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted">AutoFix AI · Diagnostic report</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight">{row.carLabel}</h1>
      <p className="mt-1 text-sm text-muted">{new Date(row.createdAt).toLocaleString(language === "ru" ? "ru-RU" : language === "kk" ? "kk-KZ" : "en-US")} · {t("предварительная оценка")}</p>
      <section className="mt-5 grid items-center gap-5 rounded-lg border border-border bg-surface p-5 md:grid-cols-[auto_1fr] md:p-7"><Gauge value={row.result.winner.probability}/><div><p className="text-xs uppercase tracking-widest text-muted">{t("Предварительная гипотеза")}</p><h2 className="mt-1 font-display text-3xl">{localizedFault(row.result.winner.id, language)?.label ?? t(row.result.winner.label)}</h2><p className="mt-3 text-sm leading-6 text-muted">{localizedFault(row.result.winner.id, language)?.recommendation ?? t(row.result.winner.recommendation)}</p></div></section>
      <div className="mt-4 flex items-start gap-2 rounded-md border border-primary/30 bg-primary/5 p-4 text-sm leading-6 text-muted"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary"/>{t("Эта вероятность не является калиброванной оценкой риска и не заменяет инструментальную диагностику.")}</div>
      {obdCodes.length ? <section className="mt-6 rounded-lg border border-border bg-surface p-5"><h2 className="font-display text-2xl">{t("Расшифровка OBD-II")}</h2><p className="mt-1 text-xs leading-5 text-muted">{t("Код указывает на направление проверки, а не подтверждает поломку конкретной детали. Для кодов производителя сверяйтесь с руководством по ремонту автомобиля.")}</p><ul className="mt-3 grid gap-3">{obdCodes.map((code) => { const info = lookupObdCode(code); return <li key={code} className="rounded-md border border-border bg-bg p-4"><p className="font-mono text-sm font-semibold text-primary">{code}<span className="ml-2 font-sans font-medium text-fg">{info?.title ?? "Нет во встроенном справочнике"}</span></p>{info ? <><p className="mt-2 text-sm leading-5 text-muted">{info.detail}</p><p className="mt-2 text-sm leading-5">{t("Система:")} {faultById(info.system).label}. {info.nextStep}</p></> : <p className="mt-2 text-sm leading-5 text-muted">{t("Формат кода корректен, но AutoFix пока не хранит его расшифровку. Проверьте код по документации производителя.")}</p>}</li>; })}</ul></section> : null}
      <section className="mt-7"><h2 className="border-b border-border pb-2 font-display text-2xl">{t("Альтернативные гипотезы")}</h2><ul className="mt-2 divide-y divide-border">{row.result.ranking.slice(0, 4).map((item) => <li key={item.id} className="flex items-center gap-3 py-3"><span className="w-12 font-mono text-sm text-primary">{Math.round(item.probability * 100)}%</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round(item.probability * 100)}%` }}/></span><span className="w-44 text-right text-sm">{localizedFault(item.id, language)?.short ?? t(item.short)}</span></li>)}</ul></section>
      <section className="mt-7"><h2 className="border-b border-border pb-2 font-display text-2xl">{t("Сравнение алгоритмов")}</h2><div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-muted"><th className="py-2 pr-3">{t("Модель")}</th><th className="py-2 pr-3">{t("Гипотеза")}</th><th className="py-2">{t("Оценка")}</th></tr></thead><tbody>{row.result.models.map((model) => <tr key={model.model} className="border-t border-border"><td className="py-3 pr-3 font-medium">{model.model}</td><td className="py-3 pr-3">{localizedFaultLabel(model.fault, language)}</td><td className="py-3 font-mono">{Math.round(model.probability * 100)}%</td></tr>)}</tbody></table></div><p className="mt-2 text-xs text-muted">{t("Совпадение моделей не подтверждает правильность гипотезы: необходима проверка на размеченных сервисных данных.")}</p></section>
      <section className="mt-7 rounded-lg border border-border bg-surface p-5"><h2 className="flex items-center gap-2 font-medium"><MessageSquareText className="size-4 text-primary"/>{t("Объяснение простым языком")}</h2><p className="mt-1 text-xs text-muted">{t("Формируется локально по признакам результата, без внешнего LLM-сервиса.")}</p>{explanation ? <><p className="mt-3 text-sm leading-6">{explanation}</p><Button variant="outline" className="mt-3" onClick={() => setExplanation(null)}>{t("Назад")}</Button><a href={chatUrl.toString()} target="_blank" rel="noopener noreferrer" className="ml-3 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg">{t("Спросить у ChatGPT")}</a></> : <Button variant="outline" className="mt-4" onClick={() => setExplanation(explainDiagnosis(row.result.winner, active, language))}>{t("Показать объяснение")}</Button>}</section>
      <Link to="/diagnose" className="mt-6 inline-block"><Button>{t("Новая диагностика")}</Button></Link>
    </div>
  );
}
