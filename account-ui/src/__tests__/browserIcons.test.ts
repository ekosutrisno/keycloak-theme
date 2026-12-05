import { describe, expect, it } from "vite-plus/test";
import { browserLogo } from "@/account-security/browserIcons";

describe("browserLogo", () => {
  it.each([
    ["Chrome/158.0.0", "Google Chrome"],
    ["Chrome Mobile/158.0", "Google Chrome"],
    ["Safari/27.2", "Safari"],
    ["Mobile Safari/18.0", "Safari"],
    ["Firefox/161.0", "Firefox Browser"],
    ["Opera/120.0", "Opera"],
    ["Vivaldi/7.4", "Vivaldi"],
    ["Edge/140.0", "Microsoft Edge"],
    ["Edg/140.0", "Microsoft Edge"],
  ])("knows %s", (browser, title) => {
    expect(browserLogo(browser)?.title).toBe(title);
  });

  it.each(["Chromium/140.0", "Other", "", undefined])(
    "has no logo for %s (the device icon stays)",
    (browser) => {
      expect(browserLogo(browser)).toBeUndefined();
    },
  );
});
