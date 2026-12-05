import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Hammer, ListOrdered, Pause, Play, PlayCircle, Trophy, User, } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import trophy from "@/assets/gd/trophy-top1.png.asset.json";
import discordIcon from "@/assets/icons/discord.svg";
import { DifficultyFace } from "@/components/difficulty-face";
import { TagIcon } from "@/components/tag-icon";
import { creatorNames, getFeaturedLevels, getLeaderboard, getRuns, } from "@/lib/content";
import { DISCORD_INVITE } from "@/lib/links";
import { getLargeThumbnailFromId, getThumbnailFromId, getYoutubeIdFromUrl, shuffle, } from "@/lib/video";
const TITLE = "RLDL — Robtop Levels Demon List";
const DESCRIPTION = "Home of the Robtop Levels Demon List: featured levels and records, the top players and the latest runs.";
// No og:image here, so hosting can add the project's own preview image.
export const Route = createFileRoute("/")({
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
    component: HomePage,
});
/** Seconds a featured slide stays up before the next random one. */
const SLIDE_SECONDS = 7;
/** How many completed runs join the featured levels. */
const FEATURED_RECORDS = 4;
const TOP_PLAYERS = 5;
const RUN_VIDEOS = 12;
/** A video's large thumbnail, falling back to the small one when YouTube has no large version. */
function VideoThumb({ id, eager }) {
    const [small, setSmall] = useState(false);
    const ref = useRef(null);
    const check = () => {
        const img = ref.current;
        // YouTube answers a missing size with a 120px placeholder instead of an error.
        if (img && img.complete && img.naturalWidth > 0 && img.naturalWidth <= 120)
            setSmall(true);
    };
    useEffect(check, []);
    return (_jsx("img", { ref: ref, className: "feature-image", src: small ? getThumbnailFromId(id) : getLargeThumbnailFromId(id), alt: "", width: 1280, height: 720, onLoad: check, ...(eager ? { fetchPriority: "high" } : {}) }));
}
function FeaturedSlide({ slide, eager }) {
    const { level, rank } = slide.item;
    const record = slide.kind === "record" ? slide.item.record : null;
    const video = record ? record.link : level.verification;
    const videoId = getYoutubeIdFromUrl(video);
    const creators = creatorNames(level);
    return (_jsxs("article", { className: "feature", children: [_jsxs("div", { className: "feature-media", children: [videoId ? _jsx(VideoThumb, { id: videoId, eager: eager }) : null, _jsxs("div", { className: "feature-text", children: [_jsx("span", { className: "feature-kind", children: record ? "Featured record" : "Featured level" }), _jsxs("h3", { children: [_jsxs("span", { className: "feature-rank", children: ["#", rank] }), level.difficulty ? _jsx(DifficultyFace, { difficulty: level.difficulty }) : null, level.name] }), record ? (_jsxs("p", { className: "feature-by", children: [_jsx("b", { children: record.user }), " \u00B7 ", record.percent, "% \u00B7 ", record.hz, "Hz"] })) : (_jsxs("p", { className: "feature-by", children: ["by ", creators.length > 0 ? creators.join(", ") : level.author, " \u00B7 verified by", " ", level.verifier] })), level.tags && level.tags.length > 0 ? (_jsx("ul", { className: "tags feature-tags", "aria-label": "Tags", children: level.tags.map((tag) => (_jsx("li", { children: _jsxs(Link, { to: "/list", search: { tags: tag.name }, className: `tag tag--${tag.kind}`, title: `Show every level tagged ${tag.name}`, children: [_jsx(TagIcon, { name: tag.name }), tag.name] }) }, tag.name))) })) : null] })] }), _jsxs("div", { className: "feature-actions", children: [_jsxs(Link, { to: "/list", search: { level: level.path }, className: "btn", children: [_jsx(ListOrdered, { "aria-hidden": "true" }), "Go to the level"] }), _jsxs("a", { className: "btn", href: video, target: "_blank", rel: "noreferrer", children: [_jsx(PlayCircle, { "aria-hidden": "true" }), record ? "Watch the run" : "Watch verification"] }), record ? (_jsxs(Link, { to: "/leaderboard", search: { user: record.user }, className: "btn", children: [_jsx(User, { "aria-hidden": "true" }), "Go to ", record.user] })) : (creators.map((name) => (_jsxs(Link, { to: "/leaderboard", search: { board: "creators", user: name }, className: "btn", children: [_jsx(Hammer, { "aria-hidden": "true" }), "Go to creator ", name] }, name))))] })] }));
}
function FeaturedCarousel({ slides }) {
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const touchStart = useRef(null);
    const count = slides.length;
    // Decided after the page is live: visitors who ask for less motion get no automatic swiping.
    useEffect(() => {
        setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }, []);
    // Swipes to a random other slide; the wait restarts whenever the slide changes.
    useEffect(() => {
        if (!playing || count < 2)
            return;
        const timer = window.setTimeout(() => {
            setIndex((i) => (i + 1 + Math.floor(Math.random() * (count - 1))) % count);
        }, SLIDE_SECONDS * 1000);
        return () => window.clearTimeout(timer);
    }, [playing, count, index]);
    const step = (by) => setIndex((i) => (i + by + count) % count);
    const onTouchStart = (event) => {
        touchStart.current = event.touches[0]?.clientX ?? null;
    };
    const onTouchEnd = (event) => {
        const end = event.changedTouches[0]?.clientX;
        if (touchStart.current === null || end === undefined)
            return;
        const moved = end - touchStart.current;
        if (Math.abs(moved) > 50)
            step(moved < 0 ? 1 : -1);
        touchStart.current = null;
    };
    const slide = slides[index];
    if (!slide) {
        return (_jsx("p", { className: "home-empty", children: "Nothing featured yet. Levels tagged Featured, Award Winning or Top Level show up here." }));
    }
    return (_jsxs("div", { className: "carousel", onTouchStart: onTouchStart, onTouchEnd: onTouchEnd, children: [_jsx("div", { className: "carousel-slide", "aria-live": "polite", children: _jsx(FeaturedSlide, { slide: slide, eager: index === 0 }) }, index), count > 1 ? (_jsxs("div", { className: "carousel-controls", children: [_jsxs("button", { type: "button", className: "round-btn", onClick: () => step(-1), children: [_jsx(ChevronLeft, { "aria-hidden": "true" }), _jsx("span", { className: "sr-only", children: "Previous featured" })] }), _jsx("div", { className: "carousel-dots", children: slides.map((item, i) => (_jsx("button", { type: "button", className: i === index ? "is-on" : "", "aria-label": `Show featured ${i + 1} of ${count}`, "aria-current": i === index ? "true" : undefined, onClick: () => setIndex(i) }, `${item.kind}-${item.item.level.path}-${i}`))) }), _jsxs("button", { type: "button", className: "round-btn", onClick: () => step(1), children: [_jsx(ChevronRight, { "aria-hidden": "true" }), _jsx("span", { className: "sr-only", children: "Next featured" })] }), _jsxs("button", { type: "button", className: "round-btn", onClick: () => setPlaying((on) => !on), children: [playing ? _jsx(Pause, { "aria-hidden": "true" }) : _jsx(Play, { "aria-hidden": "true" }), _jsx("span", { className: "sr-only", children: playing ? "Pause swiping" : "Play swiping" })] })] })) : null] }));
}
function RunStrip({ runs }) {
    const [order, setOrder] = useState(runs);
    const strip = useRef(null);
    // Shuffled once the page is live, so every visit shows different runs.
    useEffect(() => {
        setOrder(shuffle([...runs]));
    }, [runs]);
    const scroll = (direction) => {
        const el = strip.current;
        if (el)
            el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
    };
    return (_jsxs("div", { className: "runs", children: [_jsxs("button", { type: "button", className: "round-btn", onClick: () => scroll(-1), children: [_jsx(ChevronLeft, { "aria-hidden": "true" }), _jsx("span", { className: "sr-only", children: "Previous runs" })] }), _jsx("ul", { className: "run-strip", ref: strip, children: order.slice(0, RUN_VIDEOS).map(({ level, rank, record }) => (_jsx("li", { children: _jsxs("a", { className: "run", href: record.link, target: "_blank", rel: "noreferrer", children: [_jsxs("span", { className: "run-thumb", children: [_jsx("img", { src: getThumbnailFromId(getYoutubeIdFromUrl(record.link)), alt: "", width: 320, height: 180, loading: "lazy" }), _jsxs("span", { className: "run-percent", children: [record.percent, "%"] })] }), _jsx("span", { className: "run-user", children: record.user }), _jsxs("span", { className: "run-level", children: ["#", rank, " ", level.name] })] }) }, `${level.path}-${record.user}-${record.link}`))) }), _jsxs("button", { type: "button", className: "round-btn", onClick: () => scroll(1), children: [_jsx(ChevronRight, { "aria-hidden": "true" }), _jsx("span", { className: "sr-only", children: "Next runs" })] })] }));
}
// Worked out once: the level files never change while the site is running.
const featuredLevels = getFeaturedLevels();
const runs = getRuns().filter((run) => getYoutubeIdFromUrl(run.record.link));
const slides = [
    ...featuredLevels.map((item) => ({ kind: "level", item })),
    ...runs
        .filter((run) => run.record.percent === 100)
        .slice(0, FEATURED_RECORDS)
        .map((item) => ({ kind: "record", item })),
];
function HomePage() {
    const players = getLeaderboard().leaderboard.slice(0, TOP_PLAYERS);
    const points = (value) => value.toLocaleString("en-US", { minimumFractionDigits: 3 });
    return (_jsx("main", { className: "dl-page page-home", children: _jsxs("section", { className: "home-inner", children: [_jsxs("header", { className: "home-hero", children: [_jsx("h1", { children: "RLDL" }), _jsx("p", { children: "Robtop Levels Demon List" }), _jsxs("nav", { className: "home-actions", "aria-label": "Main", children: [_jsxs(Link, { to: "/list", className: "btn", children: [_jsx(ListOrdered, { "aria-hidden": "true" }), "Go to the list"] }), _jsxs(Link, { to: "/leaderboard", className: "btn", children: [_jsx(Trophy, { "aria-hidden": "true" }), "Go to the leaderboard"] }), _jsxs("a", { className: "btn btn--discord", href: DISCORD_INVITE, children: [_jsx("img", { src: discordIcon, alt: "" }), "Join the discord"] })] })] }), _jsxs("section", { className: "home-section", "aria-labelledby": "home-featured", children: [_jsx("h2", { id: "home-featured", children: "Featured levels/records" }), _jsx(FeaturedCarousel, { slides: slides })] }), _jsxs("section", { className: "home-section", "aria-labelledby": "home-players", children: [_jsx("h2", { id: "home-players", children: "Top players" }), _jsx("ol", { className: "top-players", children: players.map((player, i) => (_jsx("li", { children: _jsxs(Link, { to: "/leaderboard", search: { user: player.user }, className: `top-player${i === 0 ? " is-first" : ""}`, children: [_jsxs("span", { className: "top-player-rank", children: ["#", i + 1] }), _jsxs("span", { className: "top-player-name", children: [player.user, i === 0 ? _jsx("img", { className: "top-trophy", src: trophy.url, alt: "Top 1" }) : null] }), _jsx("span", { className: "top-player-score", children: points(player.total) }), _jsxs("span", { className: "top-player-skill", children: [player.skillPoints.toFixed(2), "% skill"] })] }) }, player.user))) })] }), runs.length > 0 ? (_jsxs("section", { className: "home-section", "aria-labelledby": "home-runs", children: [_jsx("h2", { id: "home-runs", children: "Random runs" }), _jsx(RunStrip, { runs: runs })] })) : null] }) }));
}
