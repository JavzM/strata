import {SidebarTrigger} from "@/components/ui/sidebar.tsx";
import ThemeToggle from "@/components/theme-toggle.tsx";
import {Separator} from "@/components/ui/separator"
import LanguageToggle from "@/components/language-toggle.tsx";
import {useLocale} from "@/providers/locale-provider.tsx";

const Navbar = () => {
    const {t} = useLocale();

    return (
        <header
            className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) py-2">
            <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
                <SidebarTrigger className="-ml-1"/>
                <Separator
                    orientation="vertical"
                    className="mx-2 data-[orientation=vertical]:h-4"
                />
                <h1 className="text-base font-medium">{t("Generate a topographic wallpaper")}</h1>
                <div className="ml-auto flex items-center gap-2">
                    <LanguageToggle/>
                    <ThemeToggle/>
                </div>
            </div>
        </header>
    )

}

export default Navbar
