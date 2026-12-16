import i18n from "i18next";
import {initReactI18next} from "react-i18next";
import en from "./locales/en.json";
import es from "./locales/es.json";

const storedLanguage = localStorage.getItem("strata-locale");
const browserLanguage = navigator.language.toLowerCase().startsWith("es") ? "es" : "en";

void i18n.use(initReactI18next).init({
    resources: {en: {translation: en}, es: {translation: es}},
    lng: storedLanguage === "en" || storedLanguage === "es" ? storedLanguage : browserLanguage,
    fallbackLng: "en",
    keySeparator: false,
    interpolation: {escapeValue: false},
});

i18n.on("languageChanged", (language) => {
    const locale = language.startsWith("es") ? "es" : "en";
    localStorage.setItem("strata-locale", locale);
    document.documentElement.lang = locale;
});

export default i18n;
