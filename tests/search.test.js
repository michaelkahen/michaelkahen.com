const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { PipelineCPU, runReference } = require("../assets/js/cpu.js");

const root = path.resolve(__dirname, "..");
const origin = "https://michaelkahen.com";
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const pages = urls.map((url) => {
  const pathname = new URL(url).pathname;
  return { url, pathname, html: fs.readFileSync(path.join(root, pathname, "index.html"), "utf8") };
});
const home = pages.find((page) => page.pathname === "/");
const guides = pages.filter((page) => page.pathname !== "/");

function schema(html) {
  return JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
}

test("every submitted page has one self canonical and a unique search description", () => {
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes(origin + "/projects/ninety-union/"));
  assert.ok(urls.includes(origin + "/projects/orders-process/"));
  const descriptions = new Set();
  const titles = new Set();
  for (const { url, html } of pages) {
    const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g)];
    assert.equal(canonicals.length, 1, url);
    assert.equal(canonicals[0][1], url);
    assert.ok(!url.includes("#"));
    assert.doesNotMatch(html, /name="robots"[^>]*content="[^"]*noindex/);
    descriptions.add(html.match(/name="description"\s+content="([^"]+)"/)[1]);
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
  }
  assert.equal(descriptions.size, pages.length);
  assert.equal(titles.size, pages.length);
});

test("project guides are linked from visible homepage summaries and resolve without scripts", () => {
  const summary = home.html.match(/<section class="portfolio-overview"[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(summary, /\bhidden\b/);
  for (const { pathname, html } of guides) {
    assert.ok(summary.includes('href="' + pathname + '"'));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.doesNotMatch(html, /<script[^>]*\bsrc=/);
    assert.match(html, /<main id="guide" tabindex="-1">/);
    assert.match(html, /<div class="guide-content">/);
  }
});

test("internal page links, assets, and fragments have real destinations", () => {
  for (const { url, html } of pages) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, url + " duplicate IDs");
    for (const [, reference] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const destination = new URL(reference.replace(/&amp;/g, "&"), url);
      if (destination.origin !== origin) continue;
      const local = path.join(root, destination.pathname);
      const file = destination.pathname.endsWith("/") ? path.join(local, "index.html") : local;
      assert.ok(fs.existsSync(file), url + " → " + reference);
      if (destination.hash && file.endsWith(".html")) {
        const target = fs.readFileSync(file, "utf8");
        assert.ok(target.includes('id="' + destination.hash.slice(1) + '"'), reference);
      }
    }
  }
});

test("profile and guide schema use valid datetimes and match their visible pages", () => {
  const datetime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
  const profile = schema(home.html).find((entry) => entry["@type"] === "ProfilePage");
  for (const field of ["dateCreated", "dateModified"]) {
    assert.match(profile[field], datetime, field);
    assert.ok(Number.isFinite(Date.parse(profile[field])));
  }
  for (const { url, html } of guides) {
    const graph = schema(html);
    const article = graph.find((entry) => entry["@type"] === "TechArticle");
    assert.equal(article.url, url);
    assert.equal(article.headline, html.match(/<h1>(.*?)<\/h1>/)[1]);
    assert.match(article.datePublished, datetime);
    assert.match(article.dateModified, datetime);
    assert.ok(graph.some((entry) => entry["@id"] === article.about["@id"]));
    const breadcrumb = graph.find((entry) => entry["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement.at(-1).item, url);
  }
});

test("published RISC-V examples deliver the documented results in both execution models", () => {
  const guide = guides.find((page) => page.pathname.includes("risc-v"));
  const examples = [...guide.html.matchAll(/<pre data-riscv-example="([^"]+)"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)];
  assert.equal(examples.length, 2);
  for (const [, name, source] of examples) {
    const cpu = new PipelineCPU({ cacheEnabled: false });
    const program = cpu.load(source);
    const result = cpu.run(1000);
    const reference = runReference(program);
    assert.equal(result.state, "halted", name);
    assert.deepEqual(result.registers, reference.registers, name);
    if (name === "forwarding") {
      assert.equal(result.registers[6], 12);
      assert.equal(result.registers[7], 19);
      assert.equal(result.stats.dataStalls, 0);
    } else {
      assert.equal(result.registers[7], 20);
      assert.equal(result.stats.dataStalls, 1);
    }
  }
});
