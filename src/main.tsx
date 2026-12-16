import {Analytics} from "@vercel/analytics/react"
import {StrictMode, Suspense, lazy} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter, Route, Routes} from "react-router-dom";
import {ThemeProvider} from "@/providers/theme-provider.tsx";
import {LocaleProvider} from "@/providers/locale-provider.tsx";
import "@/i18n";
import './index.css'
import {Spinner} from "@/components/ui/spinner.tsx";

const LandingPage = lazy(() => import("@/pages/LandingPage.tsx"));
const App = lazy(() => import("./App.tsx"));

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
            <LocaleProvider>
                <BrowserRouter>
                    <Suspense fallback={<div className="grid min-h-svh place-items-center bg-background"><Spinner className="size-8"/></div>}>
                        <Routes>
                            <Route path="/" element={<LandingPage/>}/>
                            <Route path="/generate" element={<App/>}/>
                        </Routes>
                    </Suspense>
                </BrowserRouter>
            </LocaleProvider>
        </ThemeProvider>
        <Analytics/>
    </StrictMode>
)
