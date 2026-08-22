import { readFile, writeFile } from "node:fs/promises";
import { marked } from "marked";
import { getHeadingList, gfmHeadingId } from "marked-gfm-heading-id";

const markdown = await readFile(new URL("../README.md", import.meta.url), "utf8");

marked.use(gfmHeadingId());
const content = await marked.parse(markdown, {
  gfm: true,
});

const headings = getHeadingList().filter(({ level }) => level === 2 || level === 3);
const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const navigation = headings
  .map(
    ({ id, raw, level }) =>
      `<li class="toc-level-${level}"><a href="#${encodeURIComponent(id)}">${escapeHtml(raw)}</a></li>`,
  )
  .join("\n");

const html = `<!doctype html>
<html lang="en-CA">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="A guided Jujutsu 0.44 learning resource for people familiar with Git.">
  <title>Jujutsu 0.44 for Git users</title>
  <style>
    :root {
      color-scheme: light dark;
      --background: #f6f4ef;
      --surface: #fffdfa;
      --surface-raised: #ffffff;
      --text: #22211f;
      --muted: #666159;
      --border: #d9d3c8;
      --accent: #4b3ca7;
      --accent-soft: #ece9ff;
      --code-background: #24222b;
      --code-text: #f6f2ff;
      --focus: #d14f00;
      --shadow: 0 12px 32px rgb(31 25 17 / 8%);
      --pane-padding: clamp(1.25rem, 2vw, 2rem);
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-synthesis: none;
    }

    * {
      box-sizing: border-box;
    }

    html {
      scroll-behavior: smooth;
      scroll-padding-top: 1.5rem;
    }

    body {
      margin: 0;
      background: var(--background);
      color: var(--text);
      line-height: 1.65;
    }

    a {
      color: var(--accent);
      text-underline-offset: 0.18em;
    }

    a:hover {
      text-decoration-thickness: 0.14em;
    }

    :focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 3px;
    }

    .skip-link {
      position: fixed;
      z-index: 20;
      top: 0.75rem;
      left: 0.75rem;
      padding: 0.65rem 0.9rem;
      border-radius: 0.35rem;
      background: var(--text);
      color: var(--surface);
      transform: translateY(-160%);
    }

    .skip-link:focus {
      transform: translateY(0);
    }

    .page-shell {
      display: grid;
      grid-template-columns: minmax(16rem, 19rem) minmax(0, 1fr);
      gap: clamp(1.25rem, 2.5vw, 2rem);
      width: min(100% - 2rem, 76rem);
      margin-inline: auto;
      padding-block: 2rem 6rem;
    }

    .toc {
      position: sticky;
      top: 1.5rem;
      align-self: start;
      max-height: calc(100vh - 3rem);
      overflow-y: auto;
      padding: var(--pane-padding);
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      background: var(--surface);
      box-shadow: var(--shadow);
    }

    .toc-title {
      margin: 0 0 0.75rem;
      font-size: 0.82rem;
      font-weight: 750;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }

    .toc ol {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .toc li {
      margin-block: 0.2rem;
    }

    .toc a {
      display: block;
      padding: 0.3rem 0.45rem;
      border-radius: 0.3rem;
      color: var(--text);
      font-size: 0.9rem;
      line-height: 1.3;
      text-decoration: none;
    }

    .toc a:hover {
      background: var(--accent-soft);
      color: var(--accent);
    }

    .toc-level-3 {
      padding-left: 0.8rem;
    }

    .toc-level-3 a {
      color: var(--muted);
      font-size: 0.82rem;
    }

    main {
      min-width: 0;
      padding: var(--pane-padding);
      border: 1px solid var(--border);
      border-radius: 0.9rem;
      background: var(--surface);
      box-shadow: var(--shadow);
    }

    h1, h2, h3 {
      line-height: 1.18;
      letter-spacing: -0.02em;
      text-wrap: balance;
    }

    h1 {
      margin: 0 0 1.25rem;
      font-size: clamp(2.3rem, 7vw, 4.6rem);
      color: var(--accent);
    }

    h2 {
      margin-top: 3.5rem;
      padding-top: 0.5rem;
      border-top: 1px solid var(--border);
      font-size: clamp(1.55rem, 3vw, 2rem);
    }

    h3 {
      margin-top: 2.25rem;
      font-size: 1.25rem;
    }

    p, li {
      max-width: 75ch;
    }

    strong {
      font-weight: 750;
    }

    blockquote {
      margin: 1.5rem 0;
      padding: 0.75rem 1rem;
      border-left: 0.3rem solid var(--accent);
      background: var(--accent-soft);
    }

    blockquote > :first-child {
      margin-top: 0;
    }

    blockquote > :last-child {
      margin-bottom: 0;
    }

    code {
      padding: 0.12em 0.3em;
      border-radius: 0.25em;
      background: color-mix(in srgb, var(--accent-soft) 70%, transparent);
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
      font-size: 0.9em;
    }

    pre {
      max-width: 100%;
      overflow-x: auto;
      padding: 1rem;
      border: 1px solid #383440;
      border-radius: 0.55rem;
      background: var(--code-background);
      color: var(--code-text);
      line-height: 1.5;
      tab-size: 2;
    }

    pre code {
      padding: 0;
      background: transparent;
      color: inherit;
      font-size: 0.88rem;
    }

    table {
      display: block;
      width: max-content;
      max-width: 100%;
      overflow-x: auto;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    th, td {
      min-width: 9rem;
      padding: 0.65rem 0.75rem;
      border: 1px solid var(--border);
      text-align: left;
      vertical-align: top;
    }

    th {
      background: var(--accent-soft);
    }

    details {
      margin-block: 1rem;
      padding: 0.9rem 1rem;
      border: 1px solid var(--border);
      border-radius: 0.55rem;
      background: var(--surface-raised);
    }

    summary {
      cursor: pointer;
      color: var(--accent);
      font-weight: 700;
    }

    details[open] summary {
      margin-bottom: 1rem;
    }

    input[type="checkbox"] {
      width: 1rem;
      height: 1rem;
      accent-color: var(--accent);
    }

    @media (max-width: 860px) {
      .page-shell {
        display: block;
        width: min(100% - 1rem, 52rem);
        padding-top: 0.5rem;
      }

      .toc {
        position: static;
        max-height: none;
        margin-bottom: 1rem;
      }

      .toc-level-3 {
        display: none;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      html {
        scroll-behavior: auto;
      }
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --background: #17161a;
        --surface: #201f24;
        --surface-raised: #28262c;
        --text: #f2eee6;
        --muted: #bbb4a9;
        --border: #454149;
        --accent: #bdb3ff;
        --accent-soft: #302b53;
        --focus: #ffad70;
        --shadow: 0 12px 32px rgb(0 0 0 / 30%);
      }
    }

    @media print {
      :root {
        color-scheme: light;
      }

      body {
        background: white;
        color: black;
      }

      .page-shell {
        display: block;
        width: 100%;
        padding: 0;
      }

      .toc {
        position: static;
        max-height: none;
        box-shadow: none;
      }

      main {
        border: 0;
        box-shadow: none;
      }

      a {
        color: inherit;
      }

      pre {
        white-space: pre-wrap;
      }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to the learning resource</a>
  <div class="page-shell">
    <nav class="toc" aria-label="Learning resource contents">
      <p class="toc-title">Contents</p>
      <ol>
        ${navigation}
      </ol>
    </nav>
    <main id="main-content">
      ${content}
    </main>
  </div>
</body>
</html>
`;

await writeFile(new URL("../index.html", import.meta.url), html);
console.log("Built index.html from README.md");
