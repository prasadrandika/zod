import { afterEach, beforeEach, expect, test } from "vitest";
import * as z from "zod/v4";

beforeEach(() => {
  z.config(z.locales.si());
});

afterEach(() => {
  z.config(z.locales.en());
});

test("locales - si", () => {
  const cases: [z.ZodType, unknown, string][] = [
    [z.number(), "a", "ඇතුළත් කළ අගය වලංගු නැත: බලාපොරොත්තු වූයේ සංඛ්‍යාව, ලැබුණේ පෙළ"],
    [z.string(), 1, "ඇතුළත් කළ අගය වලංගු නැත: බලාපොරොත්තු වූයේ පෙළ, ලැබුණේ සංඛ්‍යාව"],
    [z.number(), Number.NaN, "ඇතුළත් කළ අගය වලංගු නැත: බලාපොරොත්තු වූයේ සංඛ්‍යාව, ලැබුණේ NaN"],
    [z.number(), Number.POSITIVE_INFINITY, "ඇතුළත් කළ අගය වලංගු නැත: බලාපොරොත්තු වූයේ සංඛ්‍යාව, ලැබුණේ Infinity"],
    [z.boolean(), null, "ඇතුළත් කළ අගය වලංගු නැත: බලාපොරොත්තු වූයේ boolean, ලැබුණේ null"],
    [z.literal("a"), "b", 'ඇතුළත් කළ අගය වලංගු නැත: "a" විය යුතුයි'],
    [z.enum(["a", "b"]), 1, 'විකල්පය වලංගු නැත: මේවායින් එකක් විය යුතුයි: "a"|"b"'],
    [z.number().max(10), 15, "ඉතා විශාලයි: සංඛ්‍යාව 10 හෝ ඊට අඩු විය යුතුයි"],
    [z.number().lt(10), 10, "ඉතා විශාලයි: සංඛ්‍යාව 10ට වඩා අඩු විය යුතුයි"],
    [z.number().min(10), 5, "ඉතා කුඩායි: සංඛ්‍යාව 10 හෝ ඊට වැඩි විය යුතුයි"],
    [z.number().gt(10), 10, "ඉතා කුඩායි: සංඛ්‍යාව 10ට වඩා වැඩි විය යුතුයි"],
    [z.string().max(1), "ab", "වැඩියි: පෙළ තුළ අකුරු 1ක් හෝ ඊට අඩුවෙන් තිබිය යුතුයි"],
    [z.string().min(5), "hi", "අඩුයි: පෙළ තුළ අකුරු 5ක් හෝ ඊට වැඩියෙන් තිබිය යුතුයි"],
    [z.string().length(5), "hi", "අඩුයි: පෙළ තුළ අකුරු හරියටම 5ක් තිබිය යුතුයි"],
    [z.array(z.number()).length(1), [1, 2], "වැඩියි: ලැයිස්තුව තුළ අයිතම හරියටම 1ක් තිබිය යුතුයි"],
    [z.array(z.number()).min(2), [1], "අඩුයි: ලැයිස්තුව තුළ අයිතම 2ක් හෝ ඊට වැඩියෙන් තිබිය යුතුයි"],
    [z.set(z.string()).min(1), new Set(), "අඩුයි: set තුළ අයිතම 1ක් හෝ ඊට වැඩියෙන් තිබිය යුතුයි"],
    [z.map(z.string(), z.number()).min(1), new Map(), "අඩුයි: map තුළ ඇතුළත් කිරීම් 1ක් හෝ ඊට වැඩියෙන් තිබිය යුතුයි"],
    [z.file().min(1), new File([], "empty"), "අඩුයි: ගොනුව තුළ බයිට 1ක් හෝ ඊට වැඩියෙන් තිබිය යුතුයි"],
    [z.email(), "nope", "ඊමේල් ලිපිනය වලංගු නැත"],
    [z.stringFormat("custom", () => false), "xy", "custom වලංගු නැත"],
    [z.string().startsWith("ab"), "xy", 'පෙළ වලංගු නැත: "ab" වලින් ආරම්භ විය යුතුයි'],
    [z.string().endsWith("ab"), "xy", 'පෙළ වලංගු නැත: "ab" වලින් අවසන් විය යුතුයි'],
    [z.string().includes("ab"), "xy", 'පෙළ වලංගු නැත: "ab" ඇතුළත් විය යුතුයි'],
    [z.string().regex(/abcd/), "xy", "පෙළ වලංගු නැත: /abcd/ රටාවට ගැළපිය යුතුයි"],
    [z.number().multipleOf(5), 7, "සංඛ්‍යාව වලංගු නැත: 5 හි ගුණාකාරයක් විය යුතුයි"],
    [z.strictObject({ a: z.string() }), { a: "x", b: 1 }, 'හඳුනා නොගත් යතුර: "b"'],
    [z.strictObject({ a: z.string() }), { a: "x", b: 1, c: 2 }, 'හඳුනා නොගත් යතුරු: "b", "c"'],
    [z.record(z.string().min(2), z.number()), { a: 1 }, "record තුළ ඇති යතුර වලංගු නැත"],
    [z.map(z.object({}), z.number()), new Map([[{}, "a"]]), "map තුළ ඇති අගය වලංගු නැත"],
    [z.union([z.string(), z.number()]), null, "ඇතුළත් කළ අගය වලංගු නැත"],
    [z.xor([z.string(), z.string()]), "a", "ඇතුළත් කළ අගය වලංගු නැත: විකල්ප එකකට වඩා ගැළපේ"],
    [
      z.discriminatedUnion("kind", [z.object({ kind: z.literal("a") }), z.object({ kind: z.literal("b") })]),
      { kind: "c" },
      "වර්ගය තෝරන අගය වලංගු නැත: මේවායින් එකක් විය යුතුයි: 'a' | 'b'",
    ],
    [z.custom(() => false), "a", "ඇතුළත් කළ අගය වලංගු නැත"],
  ];
  for (const [schema, input, message] of cases) {
    expect(schema.safeParse(input).error!.issues[0].message).toBe(message);
  }
});
