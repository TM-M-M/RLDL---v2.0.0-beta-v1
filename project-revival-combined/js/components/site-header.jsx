import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from "@tanstack/react-router";
import darkIcon from "@/assets/icons/dark.svg";
import discordIcon from "@/assets/icons/discord.svg";
import lightIcon from "@/assets/icons/light.svg";
import { DISCORD_INVITE, SUBMISSION_FORM } from "@/lib/links";
import { ThemedIcon } from "./themed-icon";
function toggleDark() {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("dark", JSON.stringify(dark));
}
const tabs = [
    { to: "/", label: "Home" },
    { to: "/list", label: "List" },
    { to: "/leaderboard", label: "Leaderboard" },
    { to: "/roulette", label: "Roulette" },
];
export function SiteHeader() {
    // The home page has its own buttons instead of the top bar.
    const onHome = useLocation({ select: (location) => location.pathname === "/" });
    if (onHome)
        return null;
    return (_jsxs("header", { className: "dl-header", children: [_jsxs("div", { className: "logo", children: [_jsx("h2", { children: "RLDL" }), _jsx("p", { children: "v2.0.0 beta" })] }), _jsxs("nav", { className: "nav", children: [tabs.map((tab) => (_jsx(Link, { to: tab.to, className: "nav__tab", activeOptions: { exact: true }, activeProps: { className: "nav__tab--active" }, children: _jsx("span", { className: "type-label-lg", children: tab.label }) }, tab.to))), _jsxs("div", { className: "nav__actions", children: [_jsx("button", { type: "button", className: "nav__icon", onClick: toggleDark, "aria-label": "Toggle dark mode", children: _jsx(ThemedIcon, { light: darkIcon, dark: lightIcon, alt: "" }) }), _jsx("a", { className: "nav__icon", href: DISCORD_INVITE, children: _jsx("img", { src: discordIcon, alt: "Discord Logo" }) }), _jsx("a", { className: "nav__cta type-label-lg", href: SUBMISSION_FORM, target: "_blank", rel: "noreferrer", children: "Submit Record" })] })] })] }));
}
