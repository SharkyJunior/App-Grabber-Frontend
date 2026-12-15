import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("search route", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["", "google_play"],
    ["apkpure", "google_play"],
    ["apkpure,rustore,rustore", "rustore"],
    ["rustore,google_play", "rustore,google_play"],
  ])("normalizes search stores %s to %s", async (stores, expected) => {
    const fetchMock = vi.fn((url: string) => {
      const params = new URL(url).searchParams;
      expect(params.get("q")).toBe("com.uchi");
      expect(params.get("stores")).toBe(expected);
      return Promise.resolve(Response.json({ query: "com.uchi", results: [] }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const params = new URLSearchParams({ q: "com.uchi", stores });
    const res = await GET(new Request(`https://example.com/api/search?${params}`));

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(res.status).toBe(200);
  });

  it("keeps the backend status and message for a rejected query", async () => {
    const body = { error: "Некорректная ссылка" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(body, { status: 400 })));

    const res = await GET(new Request("https://example.com/api/search?q=invalid"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual(body);
  });
});
