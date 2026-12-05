import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/** Shows the light or dark drawing of an icon to match the current theme, without waiting for scripts. */
export function ThemedIcon({ light, dark, alt }) {
    return (_jsxs(_Fragment, { children: [_jsx("img", { src: light, alt: alt, className: "dark:hidden" }), _jsx("img", { src: dark, alt: alt, className: "hidden dark:block" })] }));
}
