import { assertEquals, test } from "../../../test_deps.ts";
import { renderHomePage } from "../Home.ts";

const ORIGIN = "https://example.com";

test("home page ships the live generator and preview hooks", () => {
  const html = renderHomePage(ORIGIN);
  for (
    const id of [
      "gen",
      "preview",
      "preview-frame",
      "col-presets",
      "user-presets",
    ]
  ) {
    assertEquals(html.includes(`id="${id}"`), true, `missing #${id}`);
  }
  assertEquals(html.includes("history.replaceState"), true);
  assertEquals(html.includes("location.hash"), true);
});

test("generated links always spell out the column", () => {
  const html = renderHomePage(ORIGIN);
  assertEquals(html.includes(`?username=ryo-ma&amp;column=8`), true);
});

test("home page prefills the form from query parameters", () => {
  const params = new URLSearchParams({
    column: "10",
    "no-bg": "true",
    rank: "S,AAA",
  });
  const html = renderHomePage(ORIGIN, params);
  assertEquals(
    html.includes(
      `src="${ORIGIN}/?username=ryo-ma&amp;column=10&amp;rank=S%2CAAA&amp;no-bg=true"`,
    ),
    true,
  );
  assertEquals(
    html.includes('id="column" name="column" min="1" max="64" value="10"'),
    true,
  );
  assertEquals(
    html.includes('id="no-bg" name="no-bg" value="true" checked'),
    true,
  );
  assertEquals(html.includes('value="S,AAA"'), true);
});

test("home page escapes a hostile username", () => {
  const html = renderHomePage(
    ORIGIN,
    new URLSearchParams({ column: "4", title: '"><script>alert(1)</script>' }),
  );
  assertEquals(html.includes("<script>alert(1)</script>"), false);
  assertEquals(html.includes("&lt;script&gt;"), true);
});
