/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        muted: "var(--muted)",
        base: "var(--base)",
        ...tokens("base", [100, 200, 300]),
        ...tokens("primary", [300, 400, 500, 800]),
        ...tokens("secondary", [300, 400, 500]),
        ...tokens("warning", [400, 500]),
        ...tokens("error", [500]),
      },
    },
  },
  plugins: [],
};

/** `tokens("base", [100])` gives `{ "base-100": "var(--base-100)" }` (see assets/scss/variables.scss) */
function tokens(name, steps) {
  return Object.fromEntries(steps.map((step) => [`${name}-${step}`, `var(--${name}-${step})`]));
}
