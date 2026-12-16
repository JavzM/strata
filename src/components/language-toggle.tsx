import {Button} from "@/components/ui/button.tsx";
import {useLocale} from "@/providers/locale-provider.tsx";

export default function LanguageToggle() {
    const {locale, toggleLocale} = useLocale();
    return <Button variant="ghost" size="sm" onClick={toggleLocale} aria-label={locale === "en" ? "Cambiar idioma a español" : "Switch language to English"}>{locale === "en" ? "ES" : "EN"}</Button>;
}
