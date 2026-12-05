import type { TFunction } from "i18next";
import { describe, expect, it } from "vite-plus/test";
import { parseLinks } from "@/api/parse-links";
import { ApiError, parseResponse } from "@/api/parse-response";
import { readEnvironment } from "@/environment";
import { withParents } from "@/groups/Groups";
import { routePath } from "@/root/paths";
import { beerify, debeerify, fieldName, setUserProfileServerError } from "@/user-profile/utils";
import { joinPath } from "@/utils/joinPath";
import { label } from "@/utils/label";
import { stripForeignAuthResponse } from "@/utils/stripForeignAuthResponse";

// A stand-in for i18next's t(): known keys translate, unknown keys fall back.
const messages: Record<string, string> = { firstName: "First name", "prefix.red": "Rot" };
const t = ((key: string, options?: { defaultValue?: string }) =>
  messages[key] ?? options?.defaultValue ?? key) as unknown as TFunction;

describe("label", () => {
  it("unwraps ${key} references and translates them", () => {
    expect(label(t, "${firstName}")).toBe("First name");
  });

  it("uses the fallback and the i18n prefix", () => {
    expect(label(t, undefined, "red", "prefix")).toBe("Rot");
    expect(label(t, "Plain text")).toBe("Plain text");
  });
});

describe("user profile field names", () => {
  it("keeps root attributes at the top and nests the rest under attributes", () => {
    expect(fieldName("email")).toBe("email");
    expect(fieldName("phone")).toBe("attributes.phone");
  });

  it("swaps dots so react-hook-form doesn't nest them", () => {
    expect(fieldName("org.unit")).toBe("attributes.org🍺unit");
    expect(debeerify(beerify("a.b.c"))).toBe("a.b.c");
  });

  it("puts server validation errors on their fields", () => {
    const errors: Record<string, string> = {};
    const count = setUserProfileServerError(
      [{ field: "email", errorMessage: "${firstName}", params: [] }],
      (name, error) => {
        errors[name] = error.message;
      },
      t,
    );
    expect(count).toBe(1);
    expect(errors.email).toBe("First name");
  });
});

describe("api helpers", () => {
  it("reads next/prev paging from the Link header", () => {
    const response = new Response(null, {
      headers: {
        link: '<http://kc/realms/r/account/resources?first=5&max=5>; rel="next", <http://kc/realms/r/account/resources?first=0&max=5>; rel="prev"',
      },
    });
    expect(parseLinks(response)).toEqual({
      next: { first: "5", max: "5" },
      prev: { first: "0", max: "5" },
    });
  });

  it("turns a Keycloak error body into an ApiError", async () => {
    const response = new Response(
      JSON.stringify({ errorMessage: "invalid", error_description: "x" }),
      {
        status: 400,
        headers: { "content-type": "application/json" },
      },
    );
    await expect(parseResponse(response)).rejects.toBeInstanceOf(ApiError);
  });

  it("joins URL parts with single slashes", () => {
    expect(joinPath("http://kc/", "/realms", "r/", "/account")).toBe("http://kc/realms/r/account");
  });
});

describe("routing and sign-in", () => {
  it("drops an OAuth response that keycloak-js didn't start", () => {
    expect(stripForeignAuthResponse("http://kc/a/?code=1&kc_action_status=success&x=1")).toBe(
      "http://kc/a/?x=1",
    );
    expect(stripForeignAuthResponse("http://kc/a/?code=1&state=s")).toBeUndefined();
    expect(stripForeignAuthResponse("http://kc/a/")).toBeUndefined();
  });

  it("builds route paths under the console's base URL", () => {
    const env = { baseUrl: "http://kc/realms/demo/account/" } as Parameters<typeof routePath>[0];
    expect(routePath(env, "")).toBe("/realms/demo/account/");
    expect(routePath(env, "account-security/signing-in")).toBe(
      "/realms/demo/account/account-security/signing-in",
    );
  });

  it("adds parent groups for inherited membership", () => {
    const groups = withParents([{ id: "1", name: "c", path: "/a/b/c" }]);
    expect(groups.map((g) => g.path)).toEqual(["/a/b/c", "/a/b", "/a"]);
  });
});

describe("environment", () => {
  it("reads index.ftl's JSON and fills in features older Keycloak versions don't send", () => {
    document.head.innerHTML = '<meta name="archscape-realm" content="Demo &amp; Co">';
    document.body.innerHTML = `<script id="environment" type="application/json">${JSON.stringify({
      realm: "demo",
      baseUrl: "http://kc/realms/demo/account/",
      features: { isLinkedAccountsEnabled: true },
    })}</script>`;
    const env = readEnvironment();
    expect(env.realmDisplayName).toBe("Demo & Co");
    expect(env.darkMode).toBe(true);
    expect(env.features.isLinkedAccountsEnabled).toBe(true);
    expect(env.features.isViewApplicationsEnabled).toBe(true);
    expect(env.features.isOid4VciEnabled).toBe(false);
  });
});
