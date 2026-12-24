import type { $ZodStringFormats } from "../core/checks.js";
import type * as errors from "../core/errors.js";
import * as util from "../core/util.js";

const error: () => errors.$ZodErrorMap = () => {
  const Sizable: Record<string, { unit: string; verb: string }> = {
    string: { unit: "අකුරු", verb: "තිබිය යුතුයි" },
    file: { unit: "බයිට", verb: "තිබිය යුතුයි" },
    array: { unit: "අයිතම", verb: "තිබිය යුතුයි" },
    set: { unit: "අයිතම", verb: "තිබිය යුතුයි" },
    map: { unit: "ඇතුළත් කිරීම්", verb: "තිබිය යුතුයි" },
  };

  function getSizing(origin: string): { unit: string; verb: string } | null {
    return Sizable[origin] ?? null;
  }

  const FormatDictionary: {
    [k in $ZodStringFormats | (string & {})]?: string;
  } = {
    regex: "ඇතුළත් කළ අගය",
    email: "ඊමේල් ලිපිනය",
    url: "URL",
    emoji: "ඉමොජි",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO දිනය සහ වේලාව",
    date: "ISO දිනය",
    time: "ISO වේලාව",
    duration: "ISO කාල සීමාව",
    ipv4: "IPv4 ලිපිනය",
    ipv6: "IPv6 ලිපිනය",
    mac: "MAC ලිපිනය",
    cidrv4: "IPv4 පරාසය",
    cidrv6: "IPv6 පරාසය",
    base64: "base64 පෙළ",
    base64url: "base64url පෙළ",
    json_string: "JSON පෙළ",
    e164: "E.164 දුරකථන අංකය",
    currency_code: "මුදල් වර්ගයේ කේතය",
    credit_card: "ක්‍රෙඩිට් කාඩ් අංකය",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "ඇතුළත් කළ අගය",
  };

  const TypeDictionary: {
    [k in errors.$ZodInvalidTypeExpected | (string & {})]?: string;
  } = {
    nan: "NaN",
    string: "පෙළ",
    number: "සංඛ්‍යාව",
    int: "පූර්ණ සංඛ්‍යාව",
    array: "ලැයිස්තුව",
    date: "දිනය",
    file: "ගොනුව",
  };

  function getTypeName(type: errors.$ZodInvalidTypeExpected, input?: unknown): string {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }

  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = util.parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        return `ඇතුළත් කළ අගය වලංගු නැත: බලාපොරොත්තු වූයේ ${expected}, ලැබුණේ ${received}`;
      }

      case "invalid_value":
        if (issue.values.length === 1)
          return `ඇතුළත් කළ අගය වලංගු නැත: ${util.stringifyPrimitive(issue.values[0])} විය යුතුයි`;
        return `විකල්පය වලංගු නැත: මේවායින් එකක් විය යුතුයි: ${util.joinValues(issue.values, "|")}`;

      case "too_big": {
        const origin = TypeDictionary[issue.origin] ?? issue.origin ?? "අගය";
        const sizing = getSizing(issue.origin);
        const max = issue.maximum.toString();
        if (sizing) {
          const adj = issue.exact ? `හරියටම ${max}ක්` : issue.inclusive ? `${max}ක් හෝ ඊට අඩුවෙන්` : `${max}කට වඩා අඩුවෙන්`;
          return `වැඩියි: ${origin} තුළ ${sizing.unit} ${adj} ${sizing.verb}`;
        }
        const adj = issue.exact ? `හරියටම ${max}` : issue.inclusive ? `${max} හෝ ඊට අඩු` : `${max}ට වඩා අඩු`;
        return `ඉතා විශාලයි: ${origin} ${adj} විය යුතුයි`;
      }

      case "too_small": {
        const origin = TypeDictionary[issue.origin] ?? issue.origin ?? "අගය";
        const sizing = getSizing(issue.origin);
        const min = issue.minimum.toString();
        if (sizing) {
          const adj = issue.exact ? `හරියටම ${min}ක්` : issue.inclusive ? `${min}ක් හෝ ඊට වැඩියෙන්` : `${min}කට වඩා වැඩියෙන්`;
          return `අඩුයි: ${origin} තුළ ${sizing.unit} ${adj} ${sizing.verb}`;
        }
        const adj = issue.exact ? `හරියටම ${min}` : issue.inclusive ? `${min} හෝ ඊට වැඩි` : `${min}ට වඩා වැඩි`;
        return `ඉතා කුඩායි: ${origin} ${adj} විය යුතුයි`;
      }

      case "invalid_format": {
        const _issue = issue as errors.$ZodStringFormatIssues;
        if (_issue.format === "starts_with") return `පෙළ වලංගු නැත: "${_issue.prefix}" වලින් ආරම්භ විය යුතුයි`;
        if (_issue.format === "ends_with") return `පෙළ වලංගු නැත: "${_issue.suffix}" වලින් අවසන් විය යුතුයි`;
        if (_issue.format === "includes") return `පෙළ වලංගු නැත: "${_issue.includes}" ඇතුළත් විය යුතුයි`;
        if (_issue.format === "regex") return `පෙළ වලංගු නැත: ${_issue.pattern} රටාවට ගැළපිය යුතුයි`;
        return `${FormatDictionary[_issue.format] ?? issue.format} වලංගු නැත`;
      }

      case "not_multiple_of":
        return `සංඛ්‍යාව වලංගු නැත: ${issue.divisor} හි ගුණාකාරයක් විය යුතුයි`;

      case "unrecognized_keys":
        return `හඳුනා නොගත් ${issue.keys.length > 1 ? "යතුරු" : "යතුර"}: ${util.joinValues(issue.keys, ", ")}`;

      case "invalid_key":
        return `${issue.origin} තුළ ඇති යතුර වලංගු නැත`;

      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `වර්ගය තෝරන අගය වලංගු නැත: මේවායින් එකක් විය යුතුයි: ${opts}`;
        }
        if (issue.inclusive === false) return "ඇතුළත් කළ අගය වලංගු නැත: විකල්ප එකකට වඩා ගැළපේ";
        return "ඇතුළත් කළ අගය වලංගු නැත";

      case "invalid_element":
        return `${issue.origin} තුළ ඇති අගය වලංගු නැත`;

      default:
        return "ඇතුළත් කළ අගය වලංගු නැත";
    }
  };
};

export default function (): { localeError: errors.$ZodErrorMap } {
  return {
    localeError: error(),
  };
}
