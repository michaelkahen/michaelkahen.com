const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { PipelineCPU, runReference } = require("../assets/js/cpu.js");

const root = path.resolve(__dirname, "..");
const origin = "https://michaelkahen.com";
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)].map(([, url, lastmod]) => {
  const pathname = new URL(url).pathname;
  return { url, pathname, lastmod, html: fs.readFileSync(path.join(root, pathname, "index.html"), "utf8") };
});
const urls = pages.map(({ url }) => url);
const home = pages.find((page) => page.pathname === "/");
const guides = pages.filter((page) => page.pathname !== "/");

function schema(html) {
  return JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
}

function metadata(html) {
  return new Map([...html.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]+)"/g)]
    .map(([, name, value]) => [name, value]));
}

test("every submitted page has one self canonical and a unique search description", () => {
  const projectPaths = fs.readdirSync(path.join(root, "projects"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, "projects", entry.name, "index.html")))
    .map((entry) => origin + "/projects/" + entry.name + "/");
  assert.deepEqual([...urls].sort(), [origin + "/", ...projectPaths].sort());
  assert.equal((sitemap.match(/<loc>/g) || []).length, urls.length);
  const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
  assert.ok(robots.split(/\r?\n/).includes("Sitemap: " + origin + "/sitemap.xml"));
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

test("social previews match search metadata and point to an existing local image", () => {
  for (const { url, html } of pages) {
    const meta = metadata(html);
    const title = html.match(/<title>(.*?)<\/title>/)[1].replaceAll("&amp;", "&");
    assert.equal(meta.get("og:url"), url);
    for (const platform of ["og", "twitter"]) {
      assert.equal(meta.get(platform + ":title").replaceAll("&amp;", "&"), title);
      assert.equal(meta.get(platform + ":description"), meta.get("description"));
    }
    const image = new URL(meta.get("og:image"));
    assert.equal(image.origin, origin);
    assert.equal(meta.get("twitter:image"), image.href);
    const imageFile = path.join(root, image.pathname);
    assert.ok(fs.existsSync(imageFile));
    if (image.pathname.endsWith(".png")) {
      const png = fs.readFileSync(imageFile);
      assert.equal(png.toString("ascii", 12, 16), "IHDR");
      assert.equal(Number(meta.get("og:image:width")), png.readUInt32BE(16));
      assert.equal(Number(meta.get("og:image:height")), png.readUInt32BE(20));
    }
    assert.ok(meta.get("og:image:alt"));
    assert.equal(meta.get("twitter:image:alt"), meta.get("og:image:alt"));
  }
});

test("each case study uses its own share card in article markup", () => {
  for (const slug of ["ninety-union", "orders-process"]) {
    const { html } = guides.find(({ pathname }) => pathname === "/projects/" + slug + "/");
    const image = origin + "/assets/images/" + slug + "-social-card.png";
    const meta = metadata(html);
    const article = schema(html).find((entry) => entry["@type"].includes("TechArticle"));
    assert.equal(meta.get("og:image:type"), "image/png");
    assert.equal(meta.get("og:image"), image);
    assert.equal(article.image, image);
  }
});

test("project guides are linked from visible homepage summaries and resolve without scripts", () => {
  const summary = home.html.match(/<section class="portfolio-overview"[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(summary, /\shidden(?:\s|=|>)/);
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
  assert.equal(profile.dateModified.slice(0, 10), home.lastmod);
  for (const { url, lastmod, html } of guides) {
    const graph = schema(html);
    const article = graph.find((entry) => entry["@type"].includes("TechArticle"));
    assert.ok(article["@type"].includes("Article"));
    assert.equal(article.url, url);
    assert.equal(article.mainEntityOfPage, url);
    assert.ok(profile.hasPart.some((entry) => entry["@id"] === article["@id"]));
    assert.ok(html.includes('id="' + new URL(article["@id"]).hash.slice(1) + '"'));
    assert.equal(article.headline, html.match(/<h1>(.*?)<\/h1>/)[1]);
    const meta = metadata(html);
    assert.equal(article.description, meta.get("description"));
    assert.match(article.datePublished, datetime);
    assert.match(article.dateModified, datetime);
    assert.equal(article.datePublished, meta.get("article:published_time"));
    assert.equal(article.dateModified, meta.get("article:modified_time"));
    assert.equal(article.dateModified.slice(0, 10), lastmod);
    assert.equal(article.author["@id"], profile.mainEntity["@id"]);
    assert.ok(graph.some((entry) => entry["@id"] === article.author["@id"] && entry["@type"] === "Person"));
    assert.ok(graph.some((entry) => entry["@id"] === article.about["@id"]));
    const breadcrumb = graph.find((entry) => entry["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb.itemListElement.at(-1).item, url);
    assert.ok(html.includes('aria-current="page">' + breadcrumb.itemListElement.at(-1).name + '</span>'));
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

test("each index entry links directly to a project before the expandable notes", () => {
  const directory = home.html.match(/<ul class="directory">([\s\S]+?)<\/ul>/)[1];
  const paths = [...directory.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(paths.sort(), guides.map((guide) => guide.pathname).sort());
  assert.doesNotMatch(directory, /<details|<(?:a|li)\b[^>]*\s(?:hidden|aria-hidden="true")/);
  assert.equal((home.html.match(/<h1\b/g) || []).length, 1);
  for (const id of ["cpu", "ecosystem", "factory"]) {
    assert.ok(home.html.includes('href="#' + id + '"'));
  }
});

test("all pages share the same icons and each preview matches structured data", () => {
  const images = new Set();
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "assets/site.webmanifest"), "utf8"));
  const icons = new Map(manifest.icons.map((icon) => [icon.src, icon.sizes]));
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  for (const {html} of pages) {
    const meta = metadata(html);
    assert.equal(meta.get("theme-color"), manifest.theme_color);
    const preview = meta.get("og:image");
    images.add(preview);
    const entry = schema(html).find((item) => item["@type"] === "ProfilePage" || item["@type"].includes("TechArticle"));
    assert.equal(entry.image, preview);
    for (const file of ["favicon.ico", "favicon.svg", "favicon-48x48.png", "apple-touch-icon.png"]) {
      assert.ok(html.includes('href="/assets/icons/' + file));
    }
    assert.ok(html.includes('href="/assets/site.webmanifest'));
  }
  assert.equal(images.size, pages.length);
  icons.set("/assets/icons/apple-touch-icon.png", "180x180");
  icons.set("/assets/icons/favicon-48x48.png", "48x48");
  for (const [src, sizes] of icons) {
    const png = fs.readFileSync(path.join(root, new URL(src, origin).pathname));
    assert.equal(png.readUInt32BE(16) + "x" + png.readUInt32BE(20), sizes, src);
  }
});
