// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { createFakeSupabase } from "@/test/fakeSupabase";

type Cookies = {
  setAll: (
    cookies: { name: string; value: string; options: object }[],
    headers: Record<string, string>,
  ) => void;
};

const { createServerClient } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
}));
vi.mock("@supabase/ssr", () => ({ createServerClient }));

import { config, proxy } from "./proxy";

function run(path: string, userId: string | null, refreshed = false) {
  const { client } = createFakeSupabase({ userId });
  createServerClient.mockImplementation(
    (_url: string, _key: string, opts: { cookies: Cookies }) => ({
      auth: {
        async getClaims() {
          if (refreshed) {
            opts.cookies.setAll([{ name: "sb-token", value: "new", options: {} }], {
              "Cache-Control": "private, no-store",
            });
          }
          return client.auth.getClaims();
        },
      },
    }),
  );
  return proxy(new NextRequest(`http://localhost${path}`));
}

describe("proxy", () => {
  it("redirects signed-out admin requests to /admin/login", async () => {
    const res = await run("/admin", null);
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location")!).pathname).toBe("/admin/login");
  });

  it("redirects signed-out /admin/pecas/nova to /admin/login", async () => {
    const res = await run("/admin/pecas/nova", null);
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location")!).pathname).toBe("/admin/login");
  });

  it("lets /admin/login through when signed out", async () => {
    const res = await run("/admin/login", null);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("lets /admin through when signed in", async () => {
    const res = await run("/admin", "u1");
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("forwards refreshed cookies and cache headers onto the response", async () => {
    const res = await run("/admin", "u1", true);
    expect(res.cookies.get("sb-token")?.value).toBe("new");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("forwards refreshed cookies and cache headers onto the redirect", async () => {
    const res = await run("/admin", null, true);
    expect(res.status).toBe(307);
    expect(res.cookies.get("sb-token")?.value).toBe("new");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("matches only /admin routes", () => {
    expect(config.matcher).toEqual(["/admin/:path*"]);
  });
});
