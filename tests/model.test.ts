import { test } from "node:test";
import assert from "node:assert/strict";
import { schema, kinds, sample } from "@/lib/model";
import { paste } from "@/lib/data";
import { formatter, options } from "@/lib/engine";
import { csv, filename, layout, svg } from "@/lib/export";
import { safeNext } from "@/lib/next";
import { snippet, embedConfig } from "@/lib/embed";
test("the five defaults validate and convert to two series", () => {
  for (const kind of kinds) {
    const config = schema.parse(sample(kind));
    assert.equal(options(config).series.length, 2);
  }
});
test("invalid ranges, unsupported options and injection are rejected or discarded", () => {
  const c = sample();
  for (const invalid of [
    { height: -1 },
    { min: "20", max: "1" },
    { colors: ["url(foo)"] },
    { type: "Other" },
    { title: " " },
  ])
    assert.equal(schema.safeParse({ ...c, ...invalid }).success, false);
  assert.ok(!("formatter" in schema.parse({ ...c, formatter: "unused" })));
});
test("quoted import and rectangular paste; reject invalid numbers and missing columns", () => {
  const a = paste('City,Value\n"London, UK",15');
  assert.equal(a[1][0], "London, UK");
  assert.equal(paste("12\t18", a, 1, 1)[1][2], "18");
  for (const text of ["A,B\na,NaN", "A,B\na", "A,B\na,", "X,X\na,1"])
    assert.throws(() => paste(text));
});
test("embed escaping and options", () => {
  assert.ok(
    !snippet("https://localhost", "100%", 400, '\"><script>').includes(
      "<script>",
    ),
  );
  assert.equal(embedConfig(sample(), { title: "0" }).showTitle, false);
});
test("exports: file names, CSV round trip, title wrapping and escaped SVG", () => {
  const measure = (s: string, font: string) =>
    s.length * parseFloat(font.split(" ")[1]) * 0.5;
  assert.equal(filename(" Café / Q1 ", "jpeg"), "café-q1.jpg");
  assert.equal(filename("***", "png"), "chart.png");
  const c = sample();
  c.data[1][0] = 'Jan, "early"';
  assert.deepEqual(paste(csv(c)), c.data);
  const one = layout(c, measure),
    many = layout({ ...c, width: 300, title: "x".repeat(90) }, measure);
  assert.equal(one.lines.length, 2);
  const cut = layout(
    { ...c, width: 300, height: 200, title: "x".repeat(90), subtitle: "" },
    measure,
  );
  assert.match(cut.lines.at(-1)!.text, /^x+…$/);
  assert.ok(many.lines.length > 2 && many.plot.y > one.plot.y);
  assert.ok(many.plot.y + many.plot.height <= c.height);
  for (const type of kinds) {
    const out = svg({ ...sample(type), title: "<b>&" }, measure);
    assert.match(out, /&lt;b&gt;&amp;<\/text>/);
    assert.doesNotMatch(out, /<b>|NaN|undefined/);
    assert.match(out, /Revenue|Jan/);
  }
});
test("sign-in only redirects to paths on this site", () => {
  assert.equal(safeNext("/?id=1&preview=1"), "/?id=1&preview=1");
  for (const bad of [
    undefined,
    ["/a"],
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/.//evil.example",
    "\t//evil.example",
    "javascript:alert(1)",
  ])
    assert.equal(safeNext(bad), "/dashboard");
});
test("number formatting, and charts saved before it existed", () => {
  const c = { ...sample(), prefix: "$", suffix: "" };
  const show = (n: number, short: boolean, p: object = {}) =>
    formatter({ ...c, ...p }, short)(n);
  assert.equal(show(1234567.5, false), "$1,234,567.5");
  assert.equal(show(1234567.5, true), "$1.23M");
  assert.equal(show(10000, true), "$10K");
  assert.equal(show(10000, true, { decimals: "1" }), "$10.0K");
  assert.equal(show(1234, false, { decimals: "2" }), "$1,234.00");
  assert.equal(show(1234, false, { separators: false }), "$1234");
  const old: Partial<typeof c> = { ...c };
  for (const key of [
    "shortAxis",
    "shortValues",
    "separators",
    "decimals",
  ] as const)
    delete old[key];
  assert.deepEqual(schema.parse(old), c);
});
