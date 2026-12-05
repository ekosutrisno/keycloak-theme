export const FORMAT_DATE_ONLY: Intl.DateTimeFormatOptions = { dateStyle: "long" };
export const FORMAT_TIME_ONLY: Intl.DateTimeFormatOptions = { timeStyle: "short" };
export const FORMAT_DATE_AND_TIME: Intl.DateTimeFormatOptions = {
  ...FORMAT_DATE_ONLY,
  ...FORMAT_TIME_ONLY,
};

export function formatDate(date: Date, locale = "en", options = FORMAT_DATE_AND_TIME) {
  try {
    return date.toLocaleString(locale, options);
  } catch {
    return date.toLocaleString("en", options);
  }
}
