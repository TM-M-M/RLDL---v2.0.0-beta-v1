import editorsJson from "@/data/_editors.json";
import listOrder from "@/data/_list.json";
import { averageSkill, creatorPoints, round, score, skillPoints } from "./score";
// Accepted values for a level file's "difficulty" line (upper or lower case).
export const DIFFICULTIES = [
    "Auto",
    "Easy",
    "Normal",
    "Hard",
    "Harder",
    "Insane",
    "Easy Demon",
    "Medium Demon",
    "Hard Demon",
    "Insane Demon",
    "Extreme Demon",
];
// Tags a level file's "tags" line can list, separated by commas (upper or lower case).
// The three special ones get their own color on the level's page.
export const SPECIAL_TAGS = { "Award Winning": "award", Featured: "featured", "Top Level": "top" };
export const TAGS = [
    "Fast Paced",
    "Slow Paced",
    "High CPS",
    "Low CPS",
    "Memory",
    "Shorter",
    "Short",
    "Medium Length",
    "Long",
    "XL+",
    "Good Gameplay",
    "Bad Gameplay",
    "Hard to Sightread",
    "Easy to Sightread",
    "Confusing",
    "Awkward Gameplay",
    "Easy Level",
    "Flash Warning",
    "Low Quality",
    "High Quality",
    "Award Winning",
    "Featured",
    "Top Level",
];
// Other spellings that mean a tag from the list above.
const TAG_ALIASES = { "akward gameplay": "Awkward Gameplay" };
/** Reads a "tags" line such as "High CPS, XL+, Featured". A tag not on the list is kept as written. */
export function parseTags(raw) {
    const parts = (Array.isArray(raw) ? raw : [raw ?? ""])
        .flatMap((part) => String(part).split(","))
        .map((part) => part.trim().replace(/\s+/g, " "))
        .filter(Boolean);
    const tags = [];
    parts.forEach((part) => {
        const lower = part.toLowerCase();
        const name = TAG_ALIASES[lower] ?? TAGS.find((tag) => tag.toLowerCase() === lower) ?? part;
        if (tags.some((tag) => tag.name.toLowerCase() === name.toLowerCase()))
            return;
        const special = Object.entries(SPECIAL_TAGS).find(([tag]) => tag === name);
        tags.push({ name, kind: special ? special[1] : "plain" });
    });
    return tags;
}
/** How a plain number on a level file's "enjoyment" line is shown: 8 becomes 8/10. */
export const ENJOYMENT_SCALE = 10;
/** Reads an "enjoyment" line. Empty means not rated yet; text such as "8.5/10" is kept as written. */
export function parseEnjoyment(raw) {
    const text = String(raw ?? "").trim();
    if (!text)
        return undefined;
    return /^\d+(\.\d+)?$/.test(text) ? `${text}/${ENJOYMENT_SCALE}` : text;
}
const levelFiles = import.meta.glob(["../../data/*.json", "!../../data/_*.json"], {
    eager: true,
    import: "default",
});
function loadList() {
    return listOrder.map((path) => {
        const raw = levelFiles[`../../data/${path}.json`];
        if (!raw || !Array.isArray(raw.records)) {
            return { level: null, error: path };
        }
        const { difficulty: rawDifficulty, tags: rawTags, enjoyment: rawEnjoyment, ...rest } = raw;
        const enjoyment = parseEnjoyment(rawEnjoyment);
        const wanted = rawDifficulty?.trim().toLowerCase();
        const difficulty = DIFFICULTIES.find((d) => d.toLowerCase() === wanted);
        return {
            level: {
                ...rest,
                ...(difficulty ? { difficulty } : {}),
                tags: parseTags(rawTags),
                ...(enjoyment ? { enjoyment } : {}),
                path,
                percentToQualify: Number(raw.percentToQualify),
                password: raw.password ?? "",
                records: [...raw.records].sort((a, b) => b.percent - a.percent),
            },
            error: null,
        };
    });
}
const list = loadList();
export function getList() {
    return list;
}
/** True when every wanted tag is on the level (upper or lower case). */
export function levelHasTags(level, wanted) {
    const names = (level.tags ?? []).map((tag) => tag.name.toLowerCase());
    return wanted.every((tag) => names.includes(tag.toLowerCase()));
}
/** Every tag that can be picked as a filter: the known ones, then any others typed into a level file. */
export function getAllTags(entries = list) {
    const used = entries.flatMap((entry) => entry.level?.tags ?? []).map((tag) => tag.name);
    return parseTags([...TAGS, ...used]);
}
/** Levels shown on the home page: any level tagged Featured, Award Winning or Top Level. */
export function getFeaturedLevels(entries = list) {
    return entries.flatMap((entry, i) => entry.level && (entry.level.tags ?? []).some((tag) => tag.kind !== "plain")
        ? [{ level: entry.level, rank: i + 1 }]
        : []);
}
/** Every submitted record, hardest level first. */
export function getRuns(entries = list) {
    return entries.flatMap((entry, i) => entry.level
        ? entry.level.records.map((record) => ({ level: entry.level, rank: i + 1, record }))
        : []);
}
export function getEditors() {
    return editorsJson;
}
/** Finds a name in a map ignoring case; the first spelling seen is the one kept. */
function entryFor(map, name, create) {
    const lower = name.toLowerCase();
    const key = [...map.keys()].find((u) => u.toLowerCase() === lower) ?? name;
    let value = map.get(key);
    if (!value) {
        value = create();
        map.set(key, value);
    }
    return { key, value };
}
/** The people credited for building a level: its creators line, or the author when that is empty. */
export function creatorNames(level) {
    const names = (level.creators.length > 0 ? level.creators : [level.author])
        .flatMap((name) => name.split(","))
        .map((name) => name.trim())
        .filter((name) => name && name.toLowerCase() !== "unknown");
    return names.filter((name, i) => names.findIndex((other) => other.toLowerCase() === name.toLowerCase()) === i);
}
export function buildLeaderboard(entries) {
    const scoreMap = new Map();
    const creatorMap = new Map();
    // Players who verified or completed each level, by file name.
    const victorsByLevel = new Map();
    const errors = [];
    const playerFor = (name) => entryFor(scoreMap, name, () => ({ verified: [], completed: [], progressed: [] }));
    entries.forEach((entry, index) => {
        if (!entry.level) {
            errors.push(entry.error);
            return;
        }
        const { level } = entry;
        const rank = index + 1;
        const completionScore = score(rank, 100, level.percentToQualify);
        const victors = new Set();
        victorsByLevel.set(level.path, victors);
        const verifier = playerFor(level.verifier);
        victors.add(verifier.key);
        verifier.value.verified.push({
            rank,
            level: level.name,
            score: completionScore,
            link: level.verification,
        });
        level.records.forEach((record) => {
            const player = playerFor(record.user);
            if (record.percent === 100) {
                victors.add(player.key);
                player.value.completed.push({
                    rank,
                    level: level.name,
                    score: completionScore,
                    link: record.link,
                });
                return;
            }
            player.value.progressed.push({
                rank,
                level: level.name,
                percent: record.percent,
                score: score(rank, record.percent, level.percentToQualify),
                link: record.link,
            });
        });
        const names = creatorNames(level);
        names.forEach((name) => {
            entryFor(creatorMap, name, () => []).value.push({
                rank,
                level: level.name,
                score: creatorPoints(completionScore, victors.size, names.length),
                link: level.verification,
                victors: victors.size,
            });
        });
    });
    const leaderboard = [...scoreMap.entries()].map(([user, scores]) => {
        const total = [...scores.verified, ...scores.completed, ...scores.progressed].reduce((sum, item) => sum + item.score, 0);
        const completions = [...scores.verified, ...scores.completed].map((item) => item.score);
        return { user, total: round(total), skillPoints: skillPoints(completions), ...scores };
    });
    const creators = [...creatorMap.entries()].map(([user, levels]) => ({
        user,
        total: round(levels.reduce((sum, item) => sum + item.score, 0)),
        levels,
    }));
    const skillByPlayer = new Map(leaderboard.map((row) => [row.user, row.skillPoints]));
    const averages = {};
    victorsByLevel.forEach((victors, path) => {
        averages[path] = averageSkill([...victors].map((user) => skillByPlayer.get(user) ?? 0));
    });
    return {
        leaderboard: leaderboard.sort((a, b) => b.total - a.total),
        creators: creators.sort((a, b) => b.total - a.total),
        averageSkill: averages,
        errors,
    };
}
const board = buildLeaderboard(list);
export function getLeaderboard() {
    return board;
}
