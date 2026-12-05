import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, } from "@tanstack/react-router";
import { useEffect } from "react";
import appCss from "../../css/main.css?url";
import { SiteHeader } from "../components/site-header";
const DESCRIPTION = "Ranked list of the hardest Robtop-style demon levels in Geometry Dash, with records, a player leaderboard and a level roulette.";
const DARK_MODE_SCRIPT = "try{if(JSON.parse(localStorage.getItem('dark'))===true)document.documentElement.classList.add('dark')}catch(e){}";
// Old links used #/leaderboard and #/roulette; send them to the real pages.
const LEGACY_HASH_ROUTES = { "#/leaderboard": "/leaderboard", "#/roulette": "/roulette" };
function NotFoundComponent() {
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: _jsxs("div", { className: "max-w-md text-center", children: [_jsx("h1", { className: "text-7xl font-bold text-foreground", children: "404" }), _jsx("h2", { className: "mt-4 text-xl font-semibold text-foreground", children: "Page not found" }), _jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "The page you're looking for doesn't exist or has been moved." }), _jsx("div", { className: "mt-6", children: _jsx(Link, { to: "/", className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90", children: "Go home" }) })] }) }));
}
function ErrorComponent({ error, reset }) {
    console.error(error);
    const router = useRouter();
    useEffect(() => {
        console.error("Application route error:", error);
    }, [error]);
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: _jsxs("div", { className: "max-w-md text-center", children: [_jsx("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: "This page didn't load" }), _jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Something went wrong on our end. You can try refreshing or head back home." }), _jsxs("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children: [_jsx("button", { onClick: () => {
                                router.invalidate();
                                reset();
                            }, className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90", children: "Try again" }), _jsx("a", { href: "/", className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent", children: "Go home" })] })] }) }));
}
export const Route = createRootRouteWithContext()({
    head: () => ({
        // Each content route, / included, must still set its own head(). Never add og:image or
        // twitter:image here: every page without its own would inherit the root's preview image.
        meta: [
            { charSet: "utf-8" },
            // The original site is laid out for desktop and asks phones to show it at 1024px wide.
            { name: "viewport", content: "width=1024" },
            { title: "Robtop Levels Demon List" },
            { name: "description", content: DESCRIPTION },
            { property: "og:title", content: "Robtop Levels Demon List" },
            { property: "og:description", content: DESCRIPTION },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
        links: [
            {
                rel: "stylesheet",
                href: appCss,
            },
            { rel: "icon", href: "/favicon.png", type: "image/png" },
        ],
        // Applies the saved dark mode before the page paints.
        scripts: [{ children: DARK_MODE_SCRIPT }],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
});
function RootShell({ children }) {
    return (_jsxs("html", { lang: "en", suppressHydrationWarning: true, children: [_jsx("head", { children: _jsx(HeadContent, {}) }), _jsxs("body", { children: [children, _jsx(Scripts, {})] })] }));
}
function RootComponent() {
    const { queryClient } = Route.useRouteContext();
    const router = useRouter();
    useEffect(() => {
        const hash = window.location.hash;
        if (hash === "#/leaderboard" || hash === "#/roulette") {
            void router.navigate({ to: LEGACY_HASH_ROUTES[hash], replace: true });
        }
    }, [router]);
    return (_jsxs(QueryClientProvider, { client: queryClient, children: [_jsx(SiteHeader, {}), _jsx(Outlet, {})] }));
}
