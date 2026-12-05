import { describe, expect, it } from "vite-plus/test";
import { validatePassword } from "../archscape/login/resources/js/password-policy.js";

const policy = (name, value) => ({
  name,
  policy: { value, error: `${name} must be {0}` },
});

describe("validatePassword", () => {
  it("returns no errors when there are no active policies", () => {
    expect(validatePassword("anything", [])).toEqual([]);
  });

  it("checks minimum length", () => {
    expect(validatePassword("abc", [policy("length", 8)])).toEqual(["length must be 8"]);
    expect(validatePassword("abcdefgh", [policy("length", 8)])).toEqual([]);
  });

  it("checks maximum length", () => {
    expect(validatePassword("abcdefghij", [policy("maxLength", 8)])).toEqual([
      "maxLength must be 8",
    ]);
    expect(validatePassword("abcdefgh", [policy("maxLength", 8)])).toEqual([]);
  });

  it("checks the minimum number of upper-case letters", () => {
    const rules = [policy("upperCase", 1)];
    expect(validatePassword("abcd", rules)).toEqual(["upperCase must be 1"]);
    expect(validatePassword("Abcd", rules)).toEqual([]);
    expect(validatePassword("ABCD", rules)).toEqual([]);
    // Digits and symbols are not upper-case letters.
    expect(validatePassword("1234!", rules)).toEqual(["upperCase must be 1"]);
  });

  it("checks the minimum number of lower-case letters", () => {
    const rules = [policy("lowerCase", 2)];
    expect(validatePassword("ABCd", rules)).toEqual(["lowerCase must be 2"]);
    expect(validatePassword("ABcd", rules)).toEqual([]);
    expect(validatePassword("abcd", rules)).toEqual([]);
    expect(validatePassword("12!?", rules)).toEqual(["lowerCase must be 2"]);
  });

  it("checks the minimum number of digits", () => {
    expect(validatePassword("abc1", [policy("digits", 2)])).toEqual(["digits must be 2"]);
    expect(validatePassword("ab12", [policy("digits", 2)])).toEqual([]);
  });

  it("checks the minimum number of special characters", () => {
    expect(validatePassword("abc", [policy("specialChars", 1)])).toEqual([
      "specialChars must be 1",
    ]);
    expect(validatePassword("abc!", [policy("specialChars", 1)])).toEqual([]);
  });

  it("reports every failing policy in order", () => {
    const rules = [policy("length", 10), policy("digits", 1), policy("upperCase", 1)];
    expect(validatePassword("Abc", rules)).toEqual(["length must be 10", "digits must be 1"]);
  });
});
