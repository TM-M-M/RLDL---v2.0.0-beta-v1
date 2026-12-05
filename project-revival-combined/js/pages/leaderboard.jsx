import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { ChevronRight, Crown, Flame, Hammer, Layers, Search, ShieldCheck, Sparkles, Star, TrendingUp, Trophy, Users, Zap, } from "lucide-react";
import { useEffect, useState } from "react";
import trophy from "@/assets/gd/trophy-top1.png.asset.json";
import { getLeaderboard } from "@/lib/content";
const TITLE = "Leaderboard — Robtop Levels Demon List";
const DESCRIPTION = "Player and creator rankings for the Robtop Levels Demon List: points from verified levels, completions, progress and created levels.";
export const Route = createFileRoute("/leaderboard")({
    head: () => ({
        meta: [
            { title: TITLE },
            { name: "description", content: DESCRIPTION },
            { property: "og:title", content: TITLE },
            { property: "og:description", content: DESCRIPTION },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    // ?board=creators picks the creator leaderboard; ?q= keeps a search in the address;
    // ?user= opens the board on that player or creator.
    validateSearch: (search) => {
        const q = search["q"];
        const user = search["user"];
        return {
            ...(typeof user === "string" && user ? { user } : {}),
            ...(search["board"] === "creators" ? { board: "creators" } : {}),
            ...(typeof q === "string" && q ? { q } : {}),
        };
    },
    component: LeaderboardPage,
});
/** The Geometry Dash gold trophy shown beside whoever is #1. */
function TopTrophy() {
    return _jsx("img", { className: "top-trophy", src: trophy.url, alt: "Top 1", title: "Top 1" });
}
function LevelGroup({ icon, title, items, format, }) {
    if (items.length === 0)
        return null;
    return (_jsxs("section", { className: "level-group", children: [_jsxs("header", { children: [icon, _jsx("h2", { children: title }), _jsx("span", { className: "count", children: items.length })] }), _jsx("div", { className: "chips", children: items.map((item) => (_jsx("a", { className: "chip", href: item.link, target: "_blank", rel: "noreferrer", title: `#${item.rank} · +${format(item.score)} points` +
                        (item.victors === undefined
                            ? ""
                            : ` · ${item.victors} ${item.victors === 1 ? "victor" : "victors"}`), children: item.percent === undefined ? item.level : `${item.percent}% ${item.level}` }, `${item.rank}-${item.link}`))) })] }));
}
function LeaderboardPage() {
    const { leaderboard, creators, errors } = getLeaderboard();
    const { q = "", board, user = "" } = Route.useSearch();
    const isCreators = board === "creators";
    const navigate = Route.useNavigate();
    const [selectedUser, setSelectedUser] = useState(user);
    // Someone opened from another page may sit far down the board.
    useEffect(() => {
        document.querySelector(".pick-item.is-active")?.scrollIntoView({ block: "nearest" });
    }, []);
    const [query, setQuery] = useState(q);
    // Numbers follow the visitor's own number format once the page is live in their browser.
    const hydrated = useHydrated();
    const format = (value) => value.toLocaleString(hydrated ? undefined : "en-US", { minimumFractionDigits: 3 });
    const onSearch = (value) => {
        setQuery(value);
        void navigate({
            to: ".",
            search: { ...(isCreators ? { board } : {}), ...(value.trim() ? { q: value } : {}) },
            replace: true,
        });
    };
    const rows = isCreators ? creators : leaderboard;
    const needle = query.trim().toLowerCase();
    const visible = rows
        .map((row, i) => ({ row, rank: i + 1 }))
        .filter(({ row }) => row.user.toLowerCase().includes(needle));
    // Whoever was picked on this board, or its #1 when nobody was.
    const found = rows.findIndex((row) => row.user.toLowerCase() === selectedUser.toLowerCase());
    const selectedIndex = found === -1 ? 0 : found;
    const activeUser = rows[selectedIndex]?.user;
    const player = isCreators ? undefined : leaderboard[selectedIndex];
    const creator = isCreators ? creators[selectedIndex] : undefined;
    // Hardest = the highest-placed level the player has verified or fully completed.
    const hardest = player
        ? [...player.verified, ...player.completed].sort((a, b) => a.rank - b.rank)[0]
        : undefined;
    // Best = the created level that earned the most creator points (the higher-placed one on a tie).
    const best = creator?.levels.reduce((top, item) => (top && top.score >= item.score ? top : item), undefined);
    return (_jsx("main", { className: "dl-page page-leaderboard-container", children: _jsxs("div", { className: "page-leaderboard", children: [_jsx("div", { className: "error-container", children: errors.length > 0 ? (_jsxs("p", { className: "error", children: ["Leaderboard may be incorrect, as the following levels could not be loaded:", " ", errors.join(", ")] })) : null }), _jsxs("div", { className: "board-container pick-panel", children: [_jsxs("nav", { className: "board-switch", "aria-label": "Leaderboard type", "data-board": isCreators ? "creators" : "players", children: [_jsxs(Link, { to: "/leaderboard", search: {}, replace: true, "aria-current": isCreators ? undefined : "page", onClick: () => setQuery(""), children: [_jsx(Users, { "aria-hidden": "true" }), "Players"] }), _jsxs(Link, { to: "/leaderboard", search: { board: "creators" }, replace: true, "aria-current": isCreators ? "page" : undefined, onClick: () => setQuery(""), children: [_jsx(Hammer, { "aria-hidden": "true" }), "Creators"] })] }), _jsx("div", { className: "pick-search", children: _jsxs("label", { children: [_jsx(Search, { "aria-hidden": "true" }), _jsx("input", { type: "search", value: query, onChange: (event) => onSearch(event.currentTarget.value), placeholder: isCreators ? "Search creators..." : "Search players...", "aria-label": isCreators ? "Search creators" : "Search players" }), _jsx("span", { className: "pick-count", children: visible.length })] }) }), _jsx("div", { className: "pick-scroll", children: visible.length > 0 ? (_jsx("ol", { className: "pick-list", children: visible.map(({ row, rank }) => (_jsx("li", { children: _jsxs("button", { type: "button", className: `pick-item${row.user === activeUser ? " is-active" : ""}${rank === 1 ? " is-first" : ""}`, "aria-pressed": row.user === activeUser, onClick: () => setSelectedUser(row.user), children: [_jsxs("span", { className: "pick-rank", children: ["#", rank] }), _jsxs("span", { className: "pick-name", children: [row.user, rank === 1 ? _jsx(TopTrophy, {}) : null] }), _jsx("span", { className: "pick-score", children: format(row.total) })] }) }, row.user))) })) : (_jsxs("p", { className: "pick-empty", children: ["No ", isCreators ? "creators" : "players", " match \u201C", query.trim(), "\u201D."] })) })] }), _jsxs("div", { className: "player-container", children: [player ? (_jsxs("div", { className: "player", children: [_jsx("div", { className: "player-head", children: _jsxs("h1", { children: [player.user, selectedIndex === 0 ? _jsx(TopTrophy, {}) : null] }) }), _jsxs("div", { className: "stat-tiles", children: [_jsxs("div", { className: "tile", children: [_jsx("span", { className: "tile-icon tile-icon--rank", children: _jsx(Trophy, { "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsxs("strong", { children: ["#", selectedIndex + 1] }), _jsx("span", { children: "Rank" })] })] }), _jsxs("div", { className: "tile", children: [_jsx("span", { className: "tile-icon tile-icon--score", children: _jsx(Sparkles, { "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsx("strong", { children: format(player.total) }), _jsx("span", { children: "Score" })] })] }), _jsxs("div", { className: "tile", children: [_jsx("span", { className: "tile-icon tile-icon--skill", children: _jsx(Zap, { "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsxs("strong", { className: "skill-points", children: [player.skillPoints.toFixed(2), "%"] }), _jsx("span", { children: "Skill Points" })] })] })] }), hardest ? (_jsxs("a", { className: "hardest", href: hardest.link, target: "_blank", rel: "noreferrer", children: [_jsxs("span", { className: "hardest-label", children: [_jsx(Flame, { "aria-hidden": "true" }), "Hardest level"] }), _jsxs("span", { className: "hardest-level", children: [_jsxs("b", { children: ["#", hardest.rank] }), " ", hardest.level] }), _jsx(ChevronRight, { className: "hardest-arrow", "aria-hidden": "true" })] })) : null, _jsx(LevelGroup, { icon: _jsx(ShieldCheck, { "aria-hidden": "true" }), title: "Verified", items: player.verified, format: format }), _jsx(LevelGroup, { icon: _jsx(Star, { "aria-hidden": "true" }), title: "Completed", items: player.completed, format: format }), _jsx(LevelGroup, { icon: _jsx(TrendingUp, { "aria-hidden": "true" }), title: "Progressed", items: player.progressed, format: format })] }, `player-${player.user}`)) : null, creator ? (_jsxs("div", { className: "player", children: [_jsx("div", { className: "player-head", children: _jsxs("h1", { children: [creator.user, selectedIndex === 0 ? _jsx(TopTrophy, {}) : null] }) }), _jsxs("div", { className: "stat-tiles", children: [_jsxs("div", { className: "tile", children: [_jsx("span", { className: "tile-icon tile-icon--rank", children: _jsx(Trophy, { "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsxs("strong", { children: ["#", selectedIndex + 1] }), _jsx("span", { children: "Rank" })] })] }), _jsxs("div", { className: "tile", children: [_jsx("span", { className: "tile-icon tile-icon--score", children: _jsx(Sparkles, { "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsx("strong", { children: format(creator.total) }), _jsx("span", { children: "Creator Points" })] })] }), _jsxs("div", { className: "tile", children: [_jsx("span", { className: "tile-icon tile-icon--skill", children: _jsx(Layers, { "aria-hidden": "true" }) }), _jsxs("div", { children: [_jsx("strong", { children: creator.levels.length }), _jsx("span", { children: creator.levels.length === 1 ? "Level" : "Levels" })] })] })] }), best ? (_jsxs("a", { className: "hardest hardest--best", href: best.link, target: "_blank", rel: "noreferrer", children: [_jsxs("span", { className: "hardest-label", children: [_jsx(Crown, { "aria-hidden": "true" }), "Best Level"] }), _jsxs("span", { className: "hardest-level", children: [_jsxs("b", { children: ["#", best.rank] }), " ", best.level] }), _jsx(ChevronRight, { className: "hardest-arrow", "aria-hidden": "true" })] })) : null, _jsx(LevelGroup, { icon: _jsx(Hammer, { "aria-hidden": "true" }), title: "Created levels", items: creator.levels, format: format })] }, `creator-${creator.user}`)) : null] })] }) }));
}
