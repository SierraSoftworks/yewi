import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test as base, type Locator, type Page } from "@playwright/test";

export { expect };

export type Theme = "light" | "dark";

/** The system clipboard, as each engine lets a test reach it. */
export interface Clipboard {
  read: () => Promise<string>;
  write: (text: string) => Promise<void>;
}

/**
 * WebKit refuses `readText` to a script, so read by pasting into a scratch
 * field, inside the open modal if there is one, then hand focus back.
 */
async function paste(page: Page) {
  const scratch = await page.evaluateHandle(() => {
    const focused = document.activeElement as HTMLElement | null;
    const field = Object.assign(document.createElement("textarea"), { focused });
    (document.querySelector("dialog:modal") ?? document.body).append(field);
    field.focus({ preventScroll: true });
    return field;
  });
  await page.keyboard.press("ControlOrMeta+V");
  return scratch.evaluate((field) => {
    field.remove();
    field.focused?.focus({ preventScroll: true });
    return field.value;
  });
}

export interface ExampleInfo {
  page: string;
  example: string;
  title: string;
  path: string;
}

const recorder = fileURLToPath(new URL("./replay/recorder.js", import.meta.url));
const dist = fileURLToPath(new URL("../site/dist/", import.meta.url));
const manifest = <T>(name: string): T => {
  try {
    return JSON.parse(readFileSync(dist + name, "utf8"));
  } catch {
    throw new Error(`site/dist/${name} is missing: run \`cargo xtask site\` first`);
  }
};

/** Every example on the reference site, as the prerenderer listed them. */
export const examples = manifest<ExampleInfo[]>("examples.json");
/** Every documentation route. */
export const pages = manifest<string[]>("pages.json");

/**
 * Resolves once the wasm has hydrated the page and nothing on it is still
 * loading. A component that finishes drawing after hydration (a map, a
 * canvas) marks itself `data-yi-pending` until it has.
 */
export async function hydrated(page: Page) {
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
  await expect(page.locator("[data-yi-pending]")).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
}

/** Console noise that says nothing about the page: headless WebGL reads frames back in software. */
const NOISE = /GL Driver Message .* GPU stall due to ReadPixels/;

/**
 * Headless Firefox keeps focus on the last focusable element when Tab is
 * pressed, having no browser chrome to hand it to. Give it somewhere to go.
 */
async function focusExit(page: Page, browserName: string) {
  if (browserName !== "firefox") return;
  await page.evaluate(() => {
    const exit = Object.assign(document.createElement("span"), { tabIndex: 0 });
    exit.style.cssText = "position:fixed;inset-block-end:0;inline-size:1px;block-size:1px";
    document.body.append(exit);
  });
}

export interface Fixtures {
  /**
   * Opens one example on its isolated route, waits for it to become
   * interactive and returns its stage: `await example("button/states")`.
   */
  example: (id: string, options?: { theme?: Theme }) => Promise<Locator>;
  /**
   * Opens one example as a server-only page (rendered inside `ServerOnly`, in
   * a document that loads no wasm) and returns its stage.
   */
  serverOnly: (id: string, options?: { theme?: Theme }) => Promise<Locator>;
  /** Reads and seeds the clipboard. It keeps working when a spec stubs `navigator.clipboard`. */
  clipboard: Clipboard;
  /** Console errors, warnings and uncaught exceptions seen so far. */
  problems: string[];
  /** Records what a behaviour spec does to each example, for the review gallery to replay. */
  replay: void;
}

export const test = base.extend<Fixtures>({
  clipboard: async ({ page, context, browserName }, use) => {
    // Only Chromium has these permissions. Firefox is opened up in playwright.config.ts.
    if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => ((window as any).__clipboard = navigator.clipboard));
    await use({
      read: () =>
        browserName === "webkit" ? paste(page) : page.evaluate<string>(() => (window as any).__clipboard.readText()),
      write: (text) => page.evaluate((value) => (window as any).__clipboard.writeText(value), text),
    });
  },

  problems: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (["error", "warning"].includes(message.type()) && !NOISE.test(message.text())) {
        problems.push(`${message.type()}: ${message.text()}`);
      }
    });
    page.on("pageerror", (error) => problems.push(`uncaught: ${error.message}`));
    await use(problems);
  },

  replay: [
    async ({ page }, use, testInfo) => {
      if (testInfo.project.name !== "behaviour") return use();
      // One segment per example document the spec opened, in order.
      const segments = new Map<string, { example: string; events: unknown[]; end?: string }>();
      await page.exposeBinding("__yiReplayEmit", (_source, { doc, example, event }) => {
        if (!segments.has(doc)) segments.set(doc, { example, events: [] });
        segments.get(doc)!.events.push(event);
      });
      await page.addInitScript({ path: recorder });
      await use();
      // What the example read at the end, so a replay can be checked against it.
      const end = await page
        .evaluate(() => (document.querySelector("[data-example]") as HTMLElement | null)?.innerText)
        .catch(() => undefined);
      const last = [...segments.values()].at(-1);
      if (last && end !== undefined) last.end = end;
      const recorded = [...segments.values()].filter((segment) => segment.events.length > 0);
      if (recorded.length === 0) return;
      const file = testInfo.outputPath("replay.json");
      writeFileSync(file, JSON.stringify(recorded));
      await testInfo.attach("replay", { path: file, contentType: "application/json" });
    },
    { auto: true },
  ],

  serverOnly: async ({ page, browserName }, use) => {
    let wasm = 0;
    page.on("request", (request) => {
      if (request.url().endsWith(".wasm")) wasm += 1;
    });
    await use(async (id, { theme } = {}) => {
      await page.goto(`/_static/${id}${theme ? `?theme=${theme}` : ""}`);
      await page.evaluate(() => document.fonts.ready);
      await focusExit(page, browserName);
      return page.locator("[data-example]");
    });
    expect(wasm, "a server-only page loaded wasm").toBe(0);
  },

  example: async ({ page, browserName }, use) => {
    await use(async (id, { theme } = {}) => {
      const [name, example] = id.split("/");
      if (!examples.some((e) => e.page === name && e.example === example)) {
        throw new Error(`no example "${id}"; known: ${examples.map((e) => `${e.page}/${e.example}`).join(", ")}`);
      }
      await page.goto(`/_examples/${id}${theme ? `?theme=${theme}` : ""}`);
      await hydrated(page);
      await focusExit(page, browserName);
      return page.locator("[data-example]");
    });
  },
});
