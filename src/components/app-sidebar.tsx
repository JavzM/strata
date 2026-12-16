import {
    Sidebar,
    SidebarContent, SidebarFooter,
    SidebarHeader,
} from "@/components/ui/sidebar"
import LogoDark from "../assets/logo-dark.webp"
import LogoLight from "../assets/logo-light.webp"
import {useTheme} from "@/providers/theme-provider.tsx";
import {type ComponentProps, type ReactNode} from "react";
import {Link} from "react-router-dom";
import {Github} from "lucide-react";

export function AppSidebar({children, ...props}: ComponentProps<typeof Sidebar> & { children?: ReactNode }) {
    const {resolvedTheme} = useTheme()
    return (
        <Sidebar variant={"inset"} {...props}>
            <SidebarHeader>
                <Link to={"/"}>
                    <div className={"flex items-center gap-3 transition rounded hover:bg-black/15"}>
                        <img
                            src={resolvedTheme === "dark" ? LogoDark : LogoLight}
                            alt={"app-logo"}
                            className={"rounded w-10"}
                        />
                        <span className={"text-2xl"}>Strata</span>
                    </div>
                </Link>
            </SidebarHeader>
            <SidebarContent>
                {children}
            </SidebarContent>
            <SidebarFooter className={"flex-row items-center justify-between gap-2 text-xs"}>
                <a href="https://github.com/JavzM/strata" target="_blank" rel="noopener noreferrer" className="flex size-8 shrink-0 items-center justify-center rounded-md text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" aria-label="GitHub repository" title="GitHub">
                    <Github className="size-4"/>
                </a>
                <span className="truncate text-right">© {new Date().getFullYear()} — Javier Martínez</span>
            </SidebarFooter>
        </Sidebar>
    )
}
