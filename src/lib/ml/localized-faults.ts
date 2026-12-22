import { FAULTS, type FaultId } from "./taxonomy";
import type { Language } from "../i18n";

const copy: Record<Exclude<Language, "ru">, Record<FaultId, readonly [string, string, string]>> = {
  en: {
    battery: ["Battery and starting system", "Starting / battery", "Check battery voltage, terminals and starter operation. Seek service if starting repeatedly fails."],
    ignition: ["Ignition system", "Ignition", "Have the spark plugs, ignition coils and related sensors checked, especially if starting is unstable."],
    fuel: ["Fuel system", "Fuel", "Check fuel pressure, pump, filter and injectors."],
    cooling: ["Cooling system", "Cooling", "If the engine overheats, stop safely and let it cool. Have the coolant level, radiator, thermostat and pump checked."],
    engine: ["Engine mechanics", "Engine", "Vibration and noise may involve mounts, ignition or engine wear. Seek professional diagnosis."],
    brakes: ["Braking system", "Brakes", "Brake problems are critical. Stop driving if braking is impaired and have the brakes checked."],
    sensors: ["Sensors and electronics", "Sensors", "Check diagnostic codes and have the relevant sensors inspected."],
    exhaust: ["Exhaust and catalyst", "Exhaust", "Have the exhaust system, catalyst and oxygen sensors checked."],
  },
  kk: {
    battery: ["Аккумулятор және іске қосу жүйесі", "Іске қосу / АКБ", "Аккумулятор кернеуін, клеммаларды және стартерді тексеріңіз. Іске қосу жиі қиындаса, сервиске жүгініңіз."],
    ignition: ["Тұтану жүйесі", "Тұтану", "Тұтандыру шамдарын, катушкаларды және тиісті датчиктерді тексертіңіз."],
    fuel: ["Отын жүйесі", "Отын", "Отын қысымын, сорғыны, сүзгіні және бүріккіштерді тексеріңіз."],
    cooling: ["Салқындату жүйесі", "Салқындату", "Қозғалтқыш қызып кетсе, қауіпсіз тоқтап, суытыңыз. Сұйықтық деңгейін, радиаторды, термостат пен сорғыны тексертіңіз."],
    engine: ["Қозғалтқыш механикасы", "Қозғалтқыш", "Діріл мен шу тіректерге, тұтануға немесе тозуға байланысты болуы мүмкін. Маманға жүгініңіз."],
    brakes: ["Тежегіш жүйесі", "Тежегіштер", "Тежеу нашарласа, жүрісті тоқтатып, тежегіштерді маманға тексертіңіз."],
    sensors: ["Датчиктер және электроника", "Датчиктер", "Диагностикалық кодтарды оқып, тиісті датчиктерді тексертіңіз."],
    exhaust: ["Шығарынды жүйесі және катализатор", "Шығарынды", "Шығарынды жүйесін, катализаторды және оттегі датчиктерін тексертіңіз."],
  },
};

export function localizedFault(id: string, language: Language) {
  const fault = FAULTS.find((item) => item.id === id);
  if (!fault || language === "ru") return fault;
  const [label, short, recommendation] = copy[language][fault.id];
  return { ...fault, label, short, recommendation };
}

export function localizedFaultLabel(label: string, language: Language) {
  const fault = FAULTS.find((item) => item.label === label || item.short === label);
  if (!fault) return label;
  const localized = localizedFault(fault.id, language);
  return (label === fault.short ? localized?.short : localized?.label) ?? label;
}
