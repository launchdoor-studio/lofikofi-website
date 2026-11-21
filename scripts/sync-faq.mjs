// Rewrites the FAQPage structured data in index.html from src/faq.ts, so the
// questions search engines read match the ones on the page.
// Usage (from apps/marketing): node scripts/sync-faq.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { faqGroups } from "../src/faq.ts";

const path = new URL("../index.html", import.meta.url);
const html = readFileSync(path, "utf8");

const entities = faqGroups.flatMap((group) => group.items).map((item) => ({
  "@type": "Question",
  name: item.q,
  acceptedAnswer: { "@type": "Answer", text: item.a }
}));

const pattern = /("@type": "FAQPage",\s*"@id": "[^"]+",\s*"mainEntity": )\[[\s\S]*?\n {12}\]/;
if (!pattern.test(html)) throw new Error("FAQPage block not found in index.html");

const indent = (json) => json.split("\n").map((line, i) => (i === 0 ? line : " ".repeat(12) + line)).join("\n");
writeFileSync(path, html.replace(pattern, (_, head) => head + indent(JSON.stringify(entities, null, 2))));
console.log(`index.html: ${entities.length} FAQ entries`);
