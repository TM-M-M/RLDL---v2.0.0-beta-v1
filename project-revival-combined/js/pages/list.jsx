import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Tags, X } from "lucide-react";
import { useEffect, useState } from "react";
import codeDark from "@/assets/icons/code-dark.svg";
import code from "@/assets/icons/code.svg";
import crownDark from "@/assets/icons/crown-dark.svg";
import crown from "@/assets/icons/crown.svg";
import phoneDark from "@/assets/icons/phone-landscape-dark.svg";
import phone from "@/assets/icons/phone-landscape.svg";
import userGearDark from "@/assets/icons/user-gear-dark.svg";
import userGear from "@/assets/icons/user-gear.svg";
import userLockDark from "@/assets/icons/user-lock-dark.svg";
import userLock from "@/assets/icons/user-lock.svg";
import userShieldDark from "@/assets/icons/user-shield-dark.svg";
import userShield from "@/assets/icons/user-shield.svg";
import { DifficultyFace } from "@/components/difficulty-face";
import { TagIcon } from "@/components/tag-icon";
import { ThemedIcon } from "@/components/themed-icon";
import { getAllTags, getEditors, getLeaderboard, getList, levelHasTags } from "@/lib/content";
import { score } from "@/lib/score";
import { embed, getThumbnailFromId, getYoutubeIdFromUrl } from "@/lib/video";
const TITLE = "List — Robtop Levels Demon List";
const DESCRIPTION = "Ranked list of the hardest Robtop-style demon levels in Geometry Dash, with creators, verifiers, points and player records.";
export const Route = createFileRoute("/list")({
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
    // ?q= and ?tags= keep a search in the address so it can be shared or reloaded;
    // ?level= opens the list on that level (its file name).
    validateSearch: (search) => {
        const text = (key) => {
            const value = search[key];
            return typeof value === "string" && value ? value : undefined;
        };
        const q = text("q");
        const tags = text("tags");
        const level = text("level");
        return { ...(q ? { q } : {}), ...(tags ? { tags } : {}), ...(level ? { level } : {}) };
    },
    component: ListPage,
});
const roleIcons = {
    owner: { light: crown, dark: crownDark },
    admin: { light: userGear, dark: userGearDark },
    helper: { light: userShield, dark: userShieldDark },
    dev: { light: code, dark: codeDark },
    trial: { light: userLock, dark: userLockDark },
};
/** Matches the closing transition of the level panel in src/styles.css. */
const CLOSE_MS = 400;
/** How many levels from the top get the highlighted name and the large video banner. */
const TOP_COUNT = 3;
const requirements = [
    "Achieved the record without using hacks (however, FPS bypass is allowed, up to 360fps)",
    "Achieved the record on the level that is listed on the site - please check the level ID before you submit a record",
    "Have either source audio or clicks/taps in the video. Edited audio only does not count",
    "The recording must have a previous attempt and entire death animation shown before the completion, unless the completion is on the first attempt. Everyplay records are exempt from this",
    "The recording must also show the player hit the endwall, or the completion will be invalidated.",
    "Do not use secret routes or bug routes",
    "Do not use easy modes, only a record of the unmodified level qualifies",
    "Once a level falls onto the Legacy List, we accept records for it for 24 hours after it falls off, then afterwards we never accept records for said level",
];
function LevelAuthors({ level }) {
    const { author, creators, verifier } = level;
    const selfVerified = author === verifier && creators.length === 0;
    return (_jsxs("div", { className: "level-authors", children: [selfVerified ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "type-title-sm", children: "Creator & Verifier" }), _jsx("p", { className: "type-body", children: _jsx("span", { children: author }) })] })) : (_jsxs(_Fragment, { children: [creators.length === 0 ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "type-title-sm", children: "Creator" }), _jsx("p", { className: "type-body", children: _jsx("span", { children: author }) })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "type-title-sm", children: "Creators" }), _jsx("p", { className: "type-body", children: _jsx("span", { children: creators.join(", ") }) })] })), _jsx("div", { className: "type-title-sm", children: "Verifier" }), _jsx("p", { className: "type-body", children: _jsx("span", { children: verifier }) })] })), _jsx("div", { className: "type-title-sm", children: "Publisher" }), _jsx("p", { className: "type-body", children: _jsx("span", { children: author }) })] }));
}
function ListPage() {
    const list = getList();
    const editors = getEditors();
    const { averageSkill } = getLeaderboard();
    // `selected` is the highlighted row (none while browsing just the list);
    // `shown` is the level in the detail panel, kept while it slides away.
    const { q = "", tags: tagParam = "", level: levelParam } = Route.useSearch();
    const navigate = Route.useNavigate();
    const opened = levelParam ? list.findIndex((entry) => entry.level?.path === levelParam) : -1;
    const start = opened === -1 ? 0 : opened;
    const [selected, setSelected] = useState(start);
    const [shown, setShown] = useState(start);
    const [detailMounted, setDetailMounted] = useState(true);
    const [query, setQuery] = useState(q);
    const [activeTags, setActiveTags] = useState(() => tagParam
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean));
    const [pickingTags, setPickingTags] = useState(false);
    const allTags = getAllTags();
    const sync = (nextQuery, nextTags) => {
        void navigate({
            to: ".",
            search: {
                ...(nextQuery.trim() ? { q: nextQuery } : {}),
                ...(nextTags.length > 0 ? { tags: nextTags.join(",") } : {}),
            },
            replace: true,
        });
    };
    const onSearch = (value) => {
        setQuery(value);
        sync(value, activeTags);
    };
    const hasTag = (name) => activeTags.some((tag) => tag.toLowerCase() === name.toLowerCase());
    const toggleTag = (name) => {
        const next = hasTag(name)
            ? activeTags.filter((tag) => tag.toLowerCase() !== name.toLowerCase())
            : [...activeTags, name];
        setActiveTags(next);
        sync(query, next);
    };
    const clearTags = () => {
        setActiveTags([]);
        sync(query, []);
    };
    // A level opened from another page may sit far down the list.
    useEffect(() => {
        document.querySelector(".pick-item.is-active")?.scrollIntoView({ block: "nearest" });
    }, []);
    const toggle = (i) => {
        if (selected === i) {
            setSelected(null);
            return;
        }
        setSelected(i);
        setShown(i);
        setDetailMounted(true);
    };
    // Once the panel has slid away, drop it so a playing video stops.
    useEffect(() => {
        if (selected !== null)
            return;
        const timer = window.setTimeout(() => setDetailMounted(false), CLOSE_MS);
        return () => window.clearTimeout(timer);
    }, [selected]);
    // Matches keep their place on the list, so results always read hardest to easiest.
    const needle = query.trim().toLowerCase();
    const visible = list
        .map((entry, i) => ({ entry, i }))
        .filter(({ entry }) => {
        // The search box looks at names only; tags are picked with the "Add tags" button.
        if (!entry.level)
            return activeTags.length === 0 && entry.error.toLowerCase().includes(needle);
        return entry.level.name.toLowerCase().includes(needle) && levelHasTags(entry.level, activeTags);
    });
    const level = list[shown]?.level ?? null;
    const rank = shown + 1;
    const errors = list.flatMap((entry) => entry.level ? [] : [`Failed to load level. (${entry.error}.json)`]);
    return (_jsxs("main", { className: `dl-page page-list${selected === null ? " is-browsing" : ""}`, children: [_jsxs("div", { className: "list-container pick-panel", children: [_jsxs("div", { className: "pick-search", children: [_jsxs("div", { className: "pick-search-row", children: [_jsxs("label", { children: [_jsx(Search, { "aria-hidden": "true" }), _jsx("input", { type: "search", value: query, onChange: (event) => onSearch(event.currentTarget.value), placeholder: "Search levels...", "aria-label": "Search levels" }), _jsx("span", { className: "pick-count", children: visible.length })] }), _jsxs("button", { type: "button", className: "pick-tags-toggle", "aria-expanded": pickingTags, onClick: () => setPickingTags((open) => !open), children: [_jsx(Tags, { "aria-hidden": "true" }), "Add tags"] })] }), pickingTags ? (_jsx("ul", { className: "tags pick-tags", "aria-label": "Tags to filter by", children: allTags.map((tag) => (_jsx("li", { children: _jsxs("button", { type: "button", className: `tag tag--${tag.kind}${hasTag(tag.name) ? " is-on" : ""}`, "aria-pressed": hasTag(tag.name), onClick: () => toggleTag(tag.name), children: [_jsx(TagIcon, { name: tag.name }), tag.name] }) }, tag.name))) })) : null, activeTags.length > 0 ? (_jsxs("ul", { className: "tags pick-tags-active", "aria-label": "Tags in use", children: [activeTags.map((name) => (_jsx("li", { children: _jsxs("button", { type: "button", className: "tag is-on", "aria-label": `Remove tag ${name}`, onClick: () => toggleTag(name), children: [_jsx(TagIcon, { name: name }), name, _jsx(X, { "aria-hidden": "true" })] }) }, name))), _jsx("li", { children: _jsx("button", { type: "button", className: "pick-tags-clear", onClick: clearTags, children: "Clear tags" }) })] })) : null] }), _jsx("div", { className: "pick-scroll", children: visible.length > 0 ? (_jsx("ol", { className: "pick-list", children: visible.map(({ entry, i }) => {
                                const isTop = i < TOP_COUNT;
                                // Every banner comes straight from the level's verification video.
                                const videoId = entry.level ? getYoutubeIdFromUrl(entry.level.verification) : "";
                                const banner = videoId ? getThumbnailFromId(videoId) : null;
                                const classes = [
                                    "pick-item",
                                    selected === i ? "is-active" : "",
                                    isTop ? "is-top" : "",
                                    banner ? "has-banner" : "",
                                    entry.level ? "" : "is-error",
                                ]
                                    .filter(Boolean)
                                    .join(" ");
                                return (_jsx("li", { children: _jsxs("button", { type: "button", className: classes, "aria-pressed": selected === i, onClick: () => toggle(i), children: [banner ? (_jsx("img", { className: "pick-banner", src: banner, alt: "", width: 320, height: 180, loading: isTop ? "eager" : "lazy" })) : null, _jsx("span", { className: "pick-rank", children: i + 1 <= 150 ? `#${i + 1}` : "Legacy" }), _jsx("span", { className: "pick-name", children: entry.level?.name ?? `Error (${entry.error}.json)` }), entry.level?.difficulty ? (_jsx(DifficultyFace, { difficulty: entry.level.difficulty })) : null] }) }, entry.level?.path ?? entry.error));
                            }) })) : (_jsx("p", { className: "pick-empty", children: "No levels match your search." })) })] }), _jsx("div", { className: "level-container", "aria-hidden": selected === null, children: !detailMounted ? null : level ? (_jsxs("div", { className: "level", children: [_jsxs("div", { className: "level-title", children: [_jsx("span", { className: "level-rank", children: rank <= 150 ? `#${rank}` : "Legacy" }), level.difficulty ? _jsx(DifficultyFace, { difficulty: level.difficulty }) : null, _jsx("h1", { children: level.name }), _jsx("button", { type: "button", className: "level-close", "aria-label": "Close level", title: "Close level", onClick: () => setSelected(null), children: _jsx(X, { "aria-hidden": "true" }) })] }), _jsx(LevelAuthors, { level: level }), _jsx("iframe", { className: "video", title: `${level.name} verification video`, src: embed(level.verification), allowFullScreen: true }), level.tags && level.tags.length > 0 ? (_jsx("ul", { className: "tags", "aria-label": "Tags", children: level.tags.map((tag) => (_jsx("li", { children: _jsxs("button", { type: "button", className: `tag tag--${tag.kind}`, title: hasTag(tag.name)
                                        ? `Stop filtering by ${tag.name}`
                                        : `Show only levels tagged ${tag.name}`, onClick: () => toggleTag(tag.name), children: [_jsx(TagIcon, { name: tag.name }), tag.name] }) }, tag.name))) })) : null, _jsxs("ul", { className: "stats", children: [_jsxs("li", { children: [_jsx("div", { className: "type-title-sm", children: "Points when completed" }), _jsx("p", { children: score(rank, 100, level.percentToQualify) })] }), _jsxs("li", { children: [_jsx("div", { className: "type-title-sm", children: "Average Skill Level" }), _jsxs("p", { children: [(averageSkill[level.path] ?? 0).toFixed(2), "%"] })] }), _jsxs("li", { children: [_jsx("div", { className: "type-title-sm", children: "Enjoyment" }), _jsx("p", { children: level.enjoyment ?? "Unrecorded" })] }), _jsxs("li", { children: [_jsx("div", { className: "type-title-sm", children: "ID" }), _jsx("p", { children: level.id })] }), _jsxs("li", { children: [_jsx("div", { className: "type-title-sm", children: "Password" }), _jsx("p", { children: level.password || "Free to Copy" })] })] }), _jsx("h2", { children: "Records" }), rank <= 75 ? (_jsxs("p", { children: [_jsxs("strong", { children: [level.percentToQualify, "%"] }), " or better to qualify"] })) : rank <= 150 ? (_jsxs("p", { children: [_jsx("strong", { children: "100%" }), " or better to qualify"] })) : (_jsx("p", { children: "This level does not accept new records." })), level.records.length === 0 ? _jsx("p", { className: "no-records", children: "No records yet." }) : null, _jsx("table", { className: "records", children: _jsx("tbody", { children: level.records.map((record) => (_jsxs("tr", { className: "record", children: [_jsx("td", { className: "percent", children: _jsxs("p", { children: [record.percent, "%"] }) }), _jsx("td", { className: "user", children: _jsx("a", { href: record.link, target: "_blank", rel: "noreferrer", className: "type-label-lg", children: record.user }) }), _jsx("td", { className: "mobile", children: record.mobile ? (_jsx(ThemedIcon, { light: phone, dark: phoneDark, alt: "Mobile" })) : null }), _jsx("td", { className: "hz", children: _jsxs("p", { children: [record.hz, "Hz"] }) })] }, `${record.user}-${record.link}`))) }) })] }, level.path)) : (_jsx("div", { className: "level level--empty", children: _jsx("p", { children: "(\u30CE\u0CA0\u76CA\u0CA0)\u30CE\u5F61\u253B\u2501\u253B" }) })) }), _jsx("div", { className: "meta-container", children: _jsxs("div", { className: "meta", children: [errors.length > 0 ? (_jsx("div", { className: "errors", children: errors.map((error) => (_jsx("p", { className: "error", children: error }, error))) })) : null, _jsx("div", { className: "og", children: _jsxs("p", { className: "type-label-md", children: ["Website layout made by", " ", _jsx("a", { href: "https://tsl.pages.dev/", target: "_blank", rel: "noreferrer", children: "TheShittyList" })] }) }), _jsxs("section", { className: "panel", children: [_jsx("h3", { children: "List Editors" }), _jsx("ol", { className: "editors", children: editors.map((editor) => {
                                        const icon = roleIcons[editor.role];
                                        return (_jsxs("li", { children: [icon ? (_jsx(ThemedIcon, { light: icon.light, dark: icon.dark, alt: editor.role })) : null, editor.link ? (_jsx("a", { className: "type-label-lg link", target: "_blank", rel: "noreferrer", href: editor.link, children: editor.name })) : (_jsx("p", { children: editor.name }))] }, `${editor.role}-${editor.name}`));
                                    }) })] }), _jsxs("section", { className: "panel requirements", children: [_jsx("h3", { children: "Submission Requirements" }), requirements.map((requirement) => (_jsx("p", { children: requirement }, requirement)))] })] }) })] }));
}
