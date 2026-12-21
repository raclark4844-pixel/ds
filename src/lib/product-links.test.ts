import assert from "node:assert/strict";
import { it } from "node:test";
import { leadLink, stormLink } from "./product-links.ts";

it("tags links to the products as coming from the parent site", () => {
  assert.equal(
    stormLink("/hail-history-by-address", "home_hero"),
    "https://www.storm-scope.com/hail-history-by-address?utm_source=demore_parent&utm_medium=referral&utm_campaign=home_hero",
  );
  assert.equal(
    leadLink(),
    "https://www.demoreleadengine.com/?utm_source=demore_parent&utm_medium=referral&utm_campaign=site",
  );
});
