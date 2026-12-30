// `Intl` objects take a while to create, so each one is made only once.
const formats = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();

/** Create an `Intl` object. A `lang` attribute with a typing error must not break the page. */
export function forLanguage<T>(language: string, create: (language?: string) => T): T {
  try {
    return create(language);
  } catch {
    return create();
  }
}

function cached<T extends Intl.DateTimeFormat | Intl.NumberFormat>(
  language: string,
  options: object,
  create: (language?: string) => T,
): T {
  const key = `${language} ${JSON.stringify(options)}`;
  const known = formats.get(key) as T | undefined;
  if (known) return known;
  const format = forLanguage(language, create);
  formats.set(key, format);
  return format;
}

/** For dates and times without a time zone, which are kept as UTC. */
export function dateFormat(language: string, options: Intl.DateTimeFormatOptions) {
  const all: Intl.DateTimeFormatOptions = { calendar: 'gregory', timeZone: 'UTC', ...options };
  return cached(language, { date: 1, ...all }, (l) => new Intl.DateTimeFormat(l, all));
}

/** For numbers that are not amounts, such as years: without a sign between the thousands. */
export function numberFormat(language: string, options: Intl.NumberFormatOptions = {}) {
  const all: Intl.NumberFormatOptions = { useGrouping: false, ...options };
  return cached(language, all, (l) => new Intl.NumberFormat(l, all));
}

/** The value of a decimal digit in any script. Each script has its ten digits in a row. */
function digitValue(digit: string): number {
  let code = digit.codePointAt(0)!;
  const start = code;
  while (start - code < 9 && /\p{Nd}/u.test(String.fromCodePoint(code - 1))) code--;
  return start - code;
}

/** Turn digits of all scripts into 0 to 9, also the wide ones that Japanese keyboards type. */
export const asciiDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => String(digitValue(digit)));
