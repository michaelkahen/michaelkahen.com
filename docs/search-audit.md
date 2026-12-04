# Michael Kahen portfolio search audit

## December 4, 2026 update

The portfolio has five canonical HTML pages. The homepage links directly to
all four project pages, and each project page links to related work through
ordinary HTML links. Each page has a distinct title and search description,
matching share metadata, and a self-referencing canonical.

The homepage profile links to the four project articles in its structured
data. The project pages use the same author identity, and their breadcrumb
labels match the visible navigation. Article modification dates match the
sitemap. Ninety Union and Orders Process use project-specific share cards
that feature their factory illustrations.

Live HTTP checks confirmed the existing apex redirects, a true 404 for a
missing path, and a sitemap listing the five canonical routes. The search
performance numbers below are the October baseline.

## October 8, 2026 audit

The homepage is indexed and crawlable, but search discovery is limited. Give
people searching for the projects useful landing pages, strengthen the visible
profile, and build relevant links to the work. The October 8, 2026 changes add
those landing pages and fix the two optional profile-schema warnings. Ranking
and click growth remain outcomes to measure after deployment.

## Search Console baseline

Observed October 8, 2026 for the `michaelkahen.com` domain property, Web search,
with no query, country, or device filters. Selecting 16 months returned the same
available history as three months: July 23 through October 5, 2026.

| Period | Clicks | Impressions | CTR | Average position |
| --- | ---: | ---: | ---: | ---: |
| All available history, July 23 to October 5 | 11 | 125 | 8.8% | 8.2 |
| Previous 28 days, August 11 to September 7 | 3 | 39 | 7.7% | 8.9 |
| Latest 28 days, September 8 to October 5 | 0 | 49 | 0% | 7.5 |

Recent impressions increased while average position improved. Losing three
clicks is worth investigating, but these small samples do not establish a
ranking penalty or a reliable click trend.

The only disclosed query is **michael kahen**: 11 clicks, 55 impressions, 20% CTR,
and position 8.0 across all available history. It had 16 impressions and no
clicks in the latest 28 days, versus 19 impressions and three clicks in the
previous 28 days. The remaining impressions are not attributed to visible
queries; they cannot be labeled nonbranded traffic. Search Console omits some
query data for privacy. [Google's performance report documentation](https://support.google.com/webmasters/answer/7576553?hl=en).

| Device, all available history | Clicks | Impressions | CTR | Average position |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 10 | 65 | 15.4% | 7.7 |
| Mobile | 1 | 60 | 1.7% | 8.7 |

Mobile deserves attention, but one click is too little evidence to attribute
its CTR to layout. Search Console CTR measures clicks from Google results,
not engagement after arriving on the website. Clear project titles and
snippets address result relevance; responsive pages support the visit.

The United States accounts for all 11 clicks and 112 of 125 impressions.
The homepage is the only page receiving reported search impressions.

Public name-search results include another [Michael Kahen profile](https://www.linkedin.com/in/michael-kahen)
alongside [the Stony Brook profile linked by this website](https://www.linkedin.com/in/michaelkahen/).
This supports distinguishing the engineering portfolio with a consistent name,
public handle, university, and project descriptions. It does not establish the
ordering of a particular user's Google results.

## Indexing and technical findings

- The homepage is on Google. Its October 6 crawl by Googlebot smartphone
  succeeded; crawling and indexing are allowed. Google selected the declared
  canonical, `https://michaelkahen.com/`.
- One page is indexed. Three exclusions are the HTTP and www homepage variants,
  which redirect to the preferred HTTPS apex URL. Their failed validation is
  expected while those redirects remain; keep the redirects.
- The existing sitemap was successfully read October 7 and contained one page.
  URL Inspection showed a temporary sitemap-processing error, but the submitted
  sitemap report showed Success. There is no evidence here that the homepage
  needs a sitemap repair.
- ProfilePage markup is valid with two optional warnings: invalid datetime
  values for `dateCreated` and `dateModified`. Full timestamps with a timezone
  replace the date-only strings.
- Manual actions and Security issues both report no issues detected.
- Core Web Vitals has insufficient usage data for mobile and desktop. It does
  not establish either a pass or a failure.
- The Links report shows zero external and zero internal links. This is a
  reported baseline, not proof that no links exist anywhere.
- Live checks returned HTTP 200 for the preferred homepage, permanent redirects
  for the HTTP and HTTPS-www homepages, and a real HTTP 404 for a nonexistent
  path. Those behaviors need no repair.

## Changes prepared for deployment

The factory interface and demos remain intact. Static HTML guides add useful
content at `/projects/risc-v-pipeline-simulator/` and `/projects/ascii-ecosystem/`.
Each guide includes a descriptive title, its own canonical and social metadata,
TechArticle and breadcrumb markup, authorship, practical instructions, technical
explanations, source links, limitations, and a link to the existing demo.

The CPU guide includes two assembly examples with tested results. The ecosystem
guide explains the actual agent rules, inherited traits, fixed simulation steps,
and habitat handling, including reseeding and decorative birds. These pages are
readable without scripts. Hash links still open the demos; independently indexed
content has real paths. [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

The homepage now exposes a biography and both project summaries on its home
view, with descriptive links to the guides. Both project detail panels also
link to the guides. The sitemap lists all three canonical pages. Project schema
uses the guide URLs and shares consistent software identifiers. Profile dates
use full ISO timestamps. Person markup also includes the existing public handle
`michaelkahen` to reinforce the identity shared by the social profiles. The changed homepage stylesheet has a fresh cache
version; the resume PDF and its version remain unchanged.

The repository README links to the public portfolio and project guides, giving
visitors to the source repository a direct path to the work. Useful content and
crawlable links align with [Google's Search Essentials](https://developers.google.com/search/docs/essentials).

## Checks after pushing

1. Confirm the homepage and both guide URLs return HTTP 200 and show this
   update. Confirm their local canonical paths match production URLs. Inspect
   both guides on a phone and launch each demo.
2. Check `https://michaelkahen.com/sitemap.xml` contains exactly the three
   canonical pages. The existing submission can be read again at the same URL;
   a new sitemap filename is unnecessary.
3. In Search Console, inspect each new guide, run Test live URL, and request
   indexing after the files are deployed. Request indexing for the updated
   homepage as well. A request does not guarantee indexing or ranking.
4. After Google's next crawl, confirm the optional ProfilePage datetime warnings
   have cleared. Validate the new structured data with Google's Rich Results
   Test; schema markup alone does not guarantee rich results.
5. Once the guides have search data, compare consecutive 28-day periods. Track
   each page separately, separate the name query from disclosed nonbranded
   queries, and compare mobile and desktop. Prioritize rising impressions for
   relevant project queries, then clicks, then visits that lead to contact.

## Work beyond the source code

Relevant links are the next practical growth step. Add the homepage to public
GitHub and LinkedIn profile website fields if it is absent, and feature the
project guides where those profiles support project links. Share a working demo
and a specific technical explanation in an appropriate engineering community
when it would help the discussion. Avoid bulk link schemes or unrelated posts.
These actions require the public deployment and actual account edits or posts;
the local code change cannot create those links.

Future articles should answer real questions encountered while building these
projects, with code, experiments, and measured results. Expand the strongest
project topic when Search Console reveals relevant queries. A large batch of
thin pages targeting broad job titles would not add comparable value.

## Local verification

- `node --test tests/*.test.js`: 39 tests pass, including canonical/sitemap/link
  checks, schema datetimes, and both published assembly examples executed against
  the pipeline and sequential reference models.
- Homepage HTML, shared CSS, and controller: 29,385 bytes gzip, below the existing
  30 KiB budget. Each project guide plus its stylesheet is about 6 KiB gzip.
- Browser checks cover the new guides, the visible homepage summaries, and both
  demo launch links at desktop and phone widths. No page-level horizontal
  overflow appeared in the checked states.

The Search Console findings describe the deployed site before this change.
Indexing and ranking results for the new pages can only be checked after push.
