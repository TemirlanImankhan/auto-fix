import { useSettings } from "./settings";
import { translate } from "./i18n";

export function useTranslation() {
  const { settings } = useSettings();
  return (source: string) => translate(settings.language, source);
}
