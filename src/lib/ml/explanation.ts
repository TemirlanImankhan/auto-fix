import type { RankedFault } from "./engine";
import type { Language } from "../i18n";
import { localizedFault } from "./localized-faults";

/** Build a repeatable, offline explanation for a model prediction. */
export function explainDiagnosis(winner: RankedFault, symptoms: string[], language: Language = "ru"): string {
  if (language !== "ru") {
    const fault = localizedFault(winner.id, language);
    const percent = Math.round(winner.probability * 100);
    if (language === "en") return `Model category: ${fault?.label ?? ""} (${percent}%). This is a statistical estimate, not a confirmed diagnosis. ${fault?.recommendation ?? ""}`;
    return `Модель санаты: ${fault?.label ?? ""} (${percent}%). Бұл статистикалық бағалау, расталған диагноз емес. ${fault?.recommendation ?? ""}`;
  }
  const confidence =
    winner.probability >= 0.7
      ? "Для введённых данных модель оценивает этот вариант как наиболее вероятный."
      : winner.probability >= 0.4
        ? "Оценка умеренная: возможны и другие причины неисправности."
        : "Оценка невысокая, поэтому результат особенно важно перепроверить.";
  const symptomText = symptoms.length
    ? `При оценке учтены отмеченные признаки: ${symptoms.join(", ")}.`
    : "Симптомы не отмечены, поэтому оценка основана только на характеристиках автомобиля.";

  return `${symptomText} Модель отнесла результат к категории «${winner.label}» с оценкой ${(winner.probability * 100).toFixed(0)}%. ${confidence} Это статистическая оценка прототипа, а не подтверждённый диагноз. ${winner.recommendation}`;
}
