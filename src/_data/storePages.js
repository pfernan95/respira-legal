/**
 * App Store custom product pages (CPPs) linked from the site, by ppid.
 * The ppid is the same in every storefront, so links use the storefront-less
 * form and Apple opens the visitor's own store.
 * Approved in App Store Connect on 8 Dec 2026; the pages, their keywords and
 * screenshots are documented in respira-app,
 * docs/store/custom-product-pages/README.md.
 *
 * Cedar (422bdbd0-…) and Ragweed 2026 (297c89b8-…) predate this file and are
 * still written inline in en-pollen-city.njk and usPollenInfo.js.
 */
const APP = "https://apps.apple.com/app/apple-store/id6759206565";
const PT = "128525298";

const ppid = {
  // RESPIRA_EU_CYPRESS: es-ES ciprés, it cipresso, pt-PT cipreste.
  cypress: "4b7409b1-ffaa-4270-bf8a-07ba812ce8bc",
  // RESPIRA_EU_TREES: alder, birch and hazel in en-GB, de, fr, it, nl, es-ES and pt-PT.
  trees: "e4dd87ce-afdc-4794-8c44-fe572163c488",
  // RESPIRA_JP_SUGI: ja スギ花粉, ヒノキ花粉.
  sugi: "ab535cfb-a529-4769-8050-5d9a5a919108",
};

/** Campaign link to a CPP; `ct` shows up in App Analytics → Campaigns. */
const url = (page, ct) => `${APP}?ppid=${ppid[page]}&pt=${PT}&ct=${ct}&mt=8`;

export default { ppid, url: { cypress: (ct) => url("cypress", ct), trees: (ct) => url("trees", ct), sugi: (ct) => url("sugi", ct) } };
