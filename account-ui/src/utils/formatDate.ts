export const FORMAT_DATE_ONLY: Intl.DateTimeFormatOptions = { dateStyle: "long" };
export const FORMAT_TIME_ONLY: Intl.DateTimeFormatOptions = { timeStyle: "short" };
export const FORMAT_DATE_AND_TIME: Intl.DateTimeFormatOptions = {
  ...FORMAT_DATE_ONLY,
  ...FORMAT_TIME_ONLY,
};
/** "Dec 5, 2026, 7:38 PM": a date and time that fits one line of a narrow card. */
export const FORMAT_DATE_AND_TIME_SHORT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

export function formatDate(date: Date, locale = "en", options = FORMAT_DATE_AND_TIME) {
  try {
    return date.toLocaleString(locale, options);
  } catch {
    return date.toLocaleString("en", options);
  }
}
