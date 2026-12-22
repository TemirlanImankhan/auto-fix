import test from "node:test";
import assert from "node:assert/strict";
import { translate } from "./i18n.ts";

test("interface labels follow the selected language", () => {
  assert.equal(translate("ru", "Мой гараж"), "Мой гараж");
  assert.equal(translate("en", "Мой гараж"), "My garage");
  assert.equal(translate("kk", "Мой гараж"), "Менің гаражым");
  assert.equal(translate("en", "Трудный запуск"), "Hard starting");
  assert.equal(translate("kk", "Подтвердите вход"), "Кіруді растаңыз");
  assert.equal(translate("en", "Выйти"), "Sign out");
  assert.equal(translate("en", "Скачать"), "Download");
  assert.equal(translate("en", "Есть вопрос?"), "Have a question?");
  assert.equal(translate("en", "Сохранить профиль"), "Save profile");
});
