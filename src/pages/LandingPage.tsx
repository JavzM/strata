import {useCallback, useState} from "react";
import {Link} from "react-router-dom";
import {ArrowDown, ArrowRight, Download, Github, Monitor, RefreshCw, ShieldCheck, SlidersHorizontal, Sparkles} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Separator} from "@/components/ui/separator.tsx";
import ThemeToggle from "@/components/theme-toggle.tsx";
import LanguageToggle from "@/components/language-toggle.tsx";
import TopographyCanvas from "@/features/topography/components/topography-canvas.tsx";
import {DEFAULT_CONFIG} from "@/features/topography/types/configuration.ts";
import type {Configuration} from "@/features/topography/types/configuration.ts";
import {useTheme} from "@/providers/theme-provider.tsx";
import {useLocale} from "@/providers/locale-provider.tsx";

const FEATURES = [
    {
        icon: Sparkles,
        title: "A different map every time",
        description: "Start with a new landscape or return to a design you love with its seed.",
    },
    {
        icon: SlidersHorizontal,
        title: "Make it yours",
        description: "Shape the terrain, tune contour density, and style major and minor lines.",
    },
    {
        icon: Monitor,
        title: "Made for your screen",
        description: "Choose from common desktop, ultrawide, and mobile wallpaper sizes.",
    },
    {
        icon: ShieldCheck,
        title: "Private by design",
        description: "Create in your browser. No account, subscription, or upload required.",
    },
];

const STEPS = [
    {number: "01", title: "Choose a starting point", description: "Pick a preset or generate a fresh terrain."},
    {number: "02", title: "Refine the contours", description: "Adjust the map until the balance feels right."},
    {number: "03", title: "Save your wallpaper", description: "Export a crisp PNG, JPEG, or scalable SVG."},
];

const THEME_COLORS = {
    dark: {bgColor: "#18181b", strokeColor: "#a1a1aa"},
    light: {bgColor: "#e4e4e7", strokeColor: "#71717a"},
};

const LandingPage = () => {
    const {resolvedTheme} = useTheme();
    const {t} = useLocale();
    const [previewConfig, setPreviewConfig] = useState<Configuration>(() => ({
        ...DEFAULT_CONFIG,
        resolution: window.matchMedia("(max-width: 640px)").matches
            ? {label: "Mobile hero preview", width: 640, height: 360}
            : {label: "Hero preview", width: 960, height: 540},
        seed: Math.floor(Math.random() * 1e9),
        octaves: 3,
        lineWidth: 0.8,
        majorLineWidth: 1.6,
        minorLineStyle: "dotted",
        majorLineStyle: "solid",
        depth: 32,
        ...THEME_COLORS[resolvedTheme],
    }));

    const [prevResolvedTheme, setPrevResolvedTheme] = useState(resolvedTheme);
    if (resolvedTheme !== prevResolvedTheme) {
        setPrevResolvedTheme(resolvedTheme);
        setPreviewConfig((previous) => ({...previous, ...THEME_COLORS[resolvedTheme]}));
    }

    const handleShuffle = useCallback(() => {
        setPreviewConfig((previous) => ({...previous, seed: Math.floor(Math.random() * 1e9)}));
    }, []);

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <title>{t("Strata — Topographic Wallpaper Generator")}</title>
            <meta name="description" content={t("The only dedicated tool for generating topographic map wallpapers. Fully customizable, every resolution, no sign-up required.")}/>

            <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
                <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8">
                    <Link to="/" className="font-semibold tracking-tight">Strata<span className="text-muted-foreground">.</span></Link>
                    <div className="flex items-center gap-1">
                        <LanguageToggle/>
                        <ThemeToggle/>
                    </div>
                </div>
            </header>

            <main className="flex-1">
                <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] flex-col justify-center overflow-hidden bg-background">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <TopographyCanvas config={previewConfig} maxDisplayWidth={1440} maxDisplayHeight={810} canvasId="topo-canvas-preview" bare/>
                        </div>
                        <div className="absolute inset-0" style={{backgroundImage: resolvedTheme === "light" ? "radial-gradient(ellipse 48% 58% at 50% 48%, color-mix(in srgb, var(--background) 72%, transparent) 0%, color-mix(in srgb, var(--background) 38%, transparent) 42%, transparent 100%), linear-gradient(to bottom, var(--background) 0%, transparent 20%, transparent 82%, var(--background) 100%)" : "radial-gradient(ellipse 55% 68% at 50% 48%, var(--background) 0%, color-mix(in srgb, var(--background) 90%, transparent) 46%, transparent 100%), linear-gradient(to bottom, var(--background) 0%, transparent 20%, transparent 82%, var(--background) 100%)"}}/>
                    </div>

                    <Button variant="outline" size="sm" onClick={handleShuffle} className="absolute right-5 top-5 z-10 rounded-full bg-background/70 backdrop-blur sm:right-8 sm:top-8">
                        <RefreshCw className="size-3.5"/>{t("Shuffle preview")}
                    </Button>

                    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-5 pb-24 pt-24 text-center sm:px-8 sm:pt-28">
                        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/65 px-3.5 py-1.5 text-xs font-medium tracking-wide text-muted-foreground shadow-sm backdrop-blur">
                            <span className="size-1.5 rounded-full bg-zinc-500"/>{t("Free · No Account · Open Source")}
                        </div>
                        <h1 className="max-w-5xl text-6xl font-semibold leading-[0.96] tracking-[-0.065em] sm:text-7xl md:text-8xl lg:text-[7.5rem] xl:text-[9rem]">
                            <span className="block">{t("Topographic wallpapers,")}</span>
                            <span className="mt-2 block bg-gradient-to-r from-zinc-500 via-zinc-950 to-zinc-500 bg-clip-text pb-3 text-transparent dark:from-zinc-300 dark:via-white dark:to-zinc-500">{t("made by you.")}</span>
                        </h1>
                        <p className="mt-7 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                            {t("Design a calm, topographic wallpaper from layered terrain and fine contour lines. Tune every detail, then export it for your screen.")}
                        </p>
                        <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                            <Button asChild size="lg" className="h-11 rounded-full px-7 shadow-lg shadow-black/10">
                                <Link to="/generate">{t("Create your wallpaper")}<ArrowRight className="size-4"/></Link>
                            </Button>
                            <Button asChild variant="outline" size="lg" className="h-11 rounded-full bg-background/60 px-7 backdrop-blur">
                                <a href="https://github.com/JavzM/strata" target="_blank" rel="noopener noreferrer"><Github className="size-4"/>{t("View on GitHub")}</a>
                            </Button>
                        </div>
                    </div>
                    <a href="#why-strata" className="absolute left-1/2 top-[calc(100svh-5.5rem)] z-10 flex -translate-x-1/2 items-center gap-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground sm:top-[calc(100svh-5.75rem)] sm:text-xs">
                        {t("Scroll to explore")}<ArrowDown className="size-3.5"/>
                    </a>
                </section>

                <Separator/>

                <section id="why-strata" className="scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28">
                    <div className="scroll-reveal mx-auto max-w-6xl">
                        <div className="mb-12 max-w-xl sm:mb-16">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("Made for making")}</p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("A little structure. A lot of possibility.")}</h2>
                        </div>
                        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
                            {FEATURES.map(({icon: Icon, title, description}, index) => (
                                <article key={title} className="flex gap-4 border-t border-border/70 pt-5">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted/80 text-muted-foreground"><Icon className="size-4"/></div>
                                    <div>
                                        <p className="mb-1 text-xs tabular-nums text-muted-foreground">0{index + 1}</p>
                                        <h3 className="font-medium tracking-tight">{t(title)}</h3>
                                        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{t(description)}</p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="border-y bg-muted/30 px-5 py-20 sm:px-8 sm:py-24">
                    <div className="scroll-reveal mx-auto max-w-6xl">
                        <div className="mb-12 max-w-xl">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("A simple process")}</p>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("From first lines to final image.")}</h2>
                        </div>
                        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
                            {STEPS.map(({number, title, description}) => (
                                <article key={number} className="border-t border-border/80 pt-5">
                                    <p className="mb-7 font-mono text-sm text-muted-foreground">{number}</p>
                                    <h3 className="font-medium tracking-tight">{t(title)}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(description)}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="relative isolate overflow-hidden px-5 py-20 sm:px-8 sm:py-28">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,var(--muted)_0%,transparent_70%)] opacity-70"/>
                    <div className="scroll-reveal mx-auto flex max-w-3xl flex-col items-center text-center">
                        <Download className="mb-5 size-5 text-muted-foreground"/>
                        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("Ready to make your map?")}</h2>
                        <p className="mt-4 max-w-lg text-muted-foreground">{t("Start with a preset, make it your own, and take it with you as PNG, JPEG, or SVG.")}</p>
                        <Button asChild size="lg" className="mt-8 h-11 rounded-full px-7">
                            <Link to="/generate">{t("Open the wallpaper studio")}<ArrowRight className="size-4"/></Link>
                        </Button>
                    </div>
                </section>
            </main>

            <footer className="border-t">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-sm text-muted-foreground sm:px-8">
                    <span>© {new Date().getFullYear()} — Javier Martínez</span>
                    <a href="https://github.com/JavzM/strata" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
                        <Github className="size-4"/>GitHub
                    </a>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
