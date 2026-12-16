import type {ReactNode} from "react";
import {useTranslation} from "react-i18next";
import i18n from "@/i18n";

export type Locale = "en" | "es";
export function LocaleProvider({children}: {children: ReactNode}) {
    return <>{children}</>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLocale() {
    const {t, i18n: instance} = useTranslation();
    const locale: Locale = instance.resolvedLanguage?.startsWith("es") ? "es" : "en";
    const toggleLocale = () => void i18n.changeLanguage(locale === "en" ? "es" : "en");
    return {locale, toggleLocale, t: (text: string) => String(t(text))};
}
