import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { getList } from "@/lib/content";
import { getThumbnailFromId, getYoutubeIdFromUrl, shuffle } from "@/lib/video";
const TITLE = "Roulette — Robtop Levels Demon List";
const DESCRIPTION = "Play a demon roulette on the Robtop Levels Demon List: beat a random level to a higher percentage each round.";
export const Route = createFileRoute("/roulette")({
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
    component: RoulettePage,
});
// Same browser storage key as the original site, so a roulette in progress carries on.
const STORAGE_KEY = "roulette";
function readSaved(text) {
    if (!text)
        return null;
    const parsed = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null)
        return null;
    const { levels, progression } = parsed;
    if (!Array.isArray(levels) || !Array.isArray(progression))
        return null;
    return { levels, progression };
}
function Btn({ children, onClick, disabled = false, className = "", }) {
    return (_jsx("button", { type: "button", className: `btn ${className}`, disabled: disabled, onClick: onClick, children: _jsx("span", { className: "type-label-lg", children: children }) }));
}
function LevelCard({ level, state, children, footer, }) {
    return (_jsxs("div", { className: `level level--${state}`, children: [_jsx("a", { href: level.video, className: "video", ...(state === "done" ? {} : { target: "_blank", rel: "noreferrer" }), children: _jsx("img", { src: getThumbnailFromId(getYoutubeIdFromUrl(level.video)), alt: "", loading: "lazy" }) }), _jsxs("div", { className: "meta", children: [_jsxs("span", { className: "rank-chip", children: ["#", level.rank] }), _jsx("h2", { children: level.name }), children] }), footer] }));
}
function RoulettePage() {
    const [levels, setLevels] = useState([]);
    const [progression, setProgression] = useState([]);
    const [percentage, setPercentage] = useState("");
    const [givenUp, setGivenUp] = useState(false);
    const [showRemaining, setShowRemaining] = useState(false);
    const [useMainList, setUseMainList] = useState(true);
    const [useExtendedList, setUseExtendedList] = useState(true);
    const [toasts, setToasts] = useState([]);
    const fileInput = useRef(null);
    // Load progress saved in this browser.
    useEffect(() => {
        try {
            const saved = readSaved(localStorage.getItem(STORAGE_KEY));
            if (saved) {
                setLevels(saved.levels);
                setProgression(saved.progression);
            }
        }
        catch {
            // Unreadable saved progress is ignored.
        }
    }, []);
    const currentLevel = levels[progression.length];
    const currentPercentage = progression[progression.length - 1] ?? 0;
    const hasCompleted = currentPercentage >= 100 || progression.length === levels.length;
    const isActive = progression.length > 0 && !givenUp && !hasCompleted;
    const showToast = (message) => {
        setToasts((current) => [...current, message]);
        setTimeout(() => setToasts((current) => current.slice(1)), 3000);
    };
    const save = (next) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    };
    const onStart = () => {
        if (isActive) {
            showToast("Give up before starting a new roulette.");
            return;
        }
        if (!useMainList && !useExtendedList) {
            return;
        }
        const fullList = getList();
        if (fullList.some((entry) => !entry.level)) {
            showToast("List is currently broken. Wait until it's fixed to start a roulette.");
            return;
        }
        const mapped = fullList.flatMap((entry, i) => entry.level
            ? [
                {
                    rank: i + 1,
                    id: entry.level.id,
                    name: entry.level.name,
                    video: entry.level.verification,
                },
            ]
            : []);
        const pool = [];
        if (useMainList)
            pool.push(...mapped.slice(0, 75));
        if (useExtendedList)
            pool.push(...mapped.slice(75, 150));
        // Up to 100 random levels
        setLevels(shuffle(pool).slice(0, 100));
        setShowRemaining(false);
        setGivenUp(false);
        setProgression([]);
        setPercentage("");
    };
    const onDone = () => {
        if (!percentage) {
            return;
        }
        const value = Number(percentage);
        if (!value) {
            return;
        }
        if (value <= currentPercentage || value > 100) {
            showToast("Invalid percentage.");
            return;
        }
        const next = [...progression, value];
        setProgression(next);
        setPercentage("");
        save({ levels, progression: next });
    };
    const onGiveUp = () => {
        setGivenUp(true);
        localStorage.removeItem(STORAGE_KEY);
    };
    const onImport = () => {
        if (isActive &&
            !window.confirm("This will overwrite the currently running roulette. Continue?")) {
            return;
        }
        fileInput.current?.click();
    };
    const onImportUpload = async (event) => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        if (!file)
            return;
        try {
            if (file.type !== "application/json") {
                showToast("Invalid file.");
                return;
            }
            const roulette = readSaved(await file.text());
            if (!roulette) {
                showToast("Invalid file.");
                return;
            }
            setLevels(roulette.levels);
            setProgression(roulette.progression);
            save(roulette);
            setGivenUp(false);
            setShowRemaining(false);
            setPercentage("");
        }
        catch {
            showToast("Invalid file.");
        }
        finally {
            // Lets the same file be chosen again.
            input.value = "";
        }
    };
    const onExport = () => {
        const file = new Blob([JSON.stringify({ levels, progression })], {
            type: "application/json",
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(file);
        link.download = "tsl_roulette";
        link.click();
        URL.revokeObjectURL(link.href);
    };
    const remaining = levels.slice(progression.length + 1, levels.length - currentPercentage + progression.length);
    return (_jsxs("main", { className: "dl-page page-roulette", children: [_jsxs("div", { className: "sidebar", children: [_jsxs("p", { className: "type-label-md note", children: ["Shameless copy of the Extreme Demon Roulette by", " ", _jsx("a", { href: "https://matcool.github.io/extreme-demon-roulette/", target: "_blank", rel: "noreferrer", children: "matcool" }), "."] }), _jsxs("form", { className: "options", onSubmit: (event) => event.preventDefault(), children: [_jsxs("div", { className: "check", children: [_jsx("input", { type: "checkbox", id: "main", checked: useMainList, onChange: (event) => setUseMainList(event.currentTarget.checked) }), _jsx("label", { htmlFor: "main", children: "Main List" })] }), _jsxs("div", { className: "check", children: [_jsx("input", { type: "checkbox", id: "extended", checked: useExtendedList, onChange: (event) => setUseExtendedList(event.currentTarget.checked) }), _jsx("label", { htmlFor: "extended", children: "Extended List" })] }), _jsx(Btn, { onClick: onStart, children: levels.length === 0 ? "Start" : "Restart" })] }), _jsx("p", { className: "type-label-md note", children: "The roulette saves automatically." }), _jsxs("form", { className: "save", onSubmit: (event) => event.preventDefault(), children: [_jsx("p", { children: "Manual Load/Save" }), _jsxs("div", { className: "btns", children: [_jsx(Btn, { onClick: onImport, children: "Import" }), _jsx(Btn, { disabled: !isActive, onClick: onExport, children: "Export" })] }), _jsx("input", { ref: fileInput, type: "file", accept: ".json", hidden: true, "aria-label": "Roulette save file", onChange: (event) => void onImportUpload(event) })] })] }), _jsx("section", { className: "levels-container", children: _jsx("div", { className: "levels", children: levels.length > 0 ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "progress", children: [_jsxs("div", { className: "progress-head", children: [_jsxs("span", { className: "type-title-sm", children: ["Level ", Math.min(progression.length + 1, levels.length), " of ", levels.length] }), _jsxs("span", { className: "type-title-sm", children: [currentPercentage, "%"] })] }), _jsx("div", { className: "progress-track", role: "progressbar", "aria-label": "Roulette progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.min(currentPercentage, 100), children: _jsx("div", { className: "progress-fill", style: { width: `${Math.min(currentPercentage, 100)}%` } }) })] }), levels.slice(0, progression.length).map((level, i) => (_jsx(LevelCard, { level: level, state: "done", children: _jsxs("span", { className: "status done", children: [progression[i], "%"] }) }, `${level.rank}-${level.id}`))), !hasCompleted && currentLevel ? (_jsx(LevelCard, { level: currentLevel, state: "current", footer: givenUp ? null : (_jsxs("form", { className: "actions", onSubmit: (event) => event.preventDefault(), children: [_jsx("input", { type: "number", value: percentage, onChange: (event) => setPercentage(event.currentTarget.value), placeholder: `At least ${currentPercentage + 1}%`, min: currentPercentage + 1, max: 100, "aria-label": "Percentage reached" }), _jsx(Btn, { onClick: onDone, children: "Done" }), _jsx(Btn, { onClick: onGiveUp, className: "btn--give-up", children: "Give Up" })] })), children: _jsxs("span", { className: "status level-id", children: ["ID ", currentLevel.id] }) })) : null, givenUp || hasCompleted ? (_jsxs("div", { className: "results", children: [_jsx("h2", { children: "Results" }), _jsxs("div", { className: "result-tiles", children: [_jsxs("div", { className: "tile", children: [_jsx("span", { className: "type-title-sm", children: "Number of levels" }), _jsx("strong", { children: progression.length })] }), _jsxs("div", { className: "tile", children: [_jsx("span", { className: "type-title-sm", children: "Highest percent" }), _jsxs("strong", { children: [currentPercentage, "%"] })] })] }), currentPercentage < 99 &&
                                        !hasCompleted &&
                                        !showRemaining &&
                                        remaining.length > 0 ? (_jsx(Btn, { onClick: () => setShowRemaining(true), children: "Show remaining levels" })) : null] })) : null, givenUp && showRemaining
                                ? remaining.map((level, i) => (_jsx(LevelCard, { level: level, state: "missed", children: _jsxs("span", { className: "status missed", children: [currentPercentage + 2 + i, "%"] }) }, `${level.rank}-${level.id}`)))
                                : null] })) : (_jsxs("div", { className: "empty", children: [_jsx("h2", { children: "Ready to spin?" }), _jsx("p", { children: "Choose which lists to draw from and press Start. Each level asks for a higher percentage than the one before." })] })) }) }), _jsx("div", { className: "toasts-container", children: _jsx("div", { className: "toasts", children: toasts.map((toast, i) => (_jsx("div", { className: "toast", children: _jsx("p", { children: toast }) }, `${toast}-${i}`))) }) })] }));
}
