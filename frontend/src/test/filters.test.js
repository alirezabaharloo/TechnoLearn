import { describe, expect, it } from "vitest";
import { buildApiParams, parseFilters } from "../hooks/useCourseFilters";

describe("parseFilters", () => {
  it("parses default values", () => {
    const f = parseFilters(new URLSearchParams(""));
    expect(f.search).toBe("");
    expect(f.category).toBe("");
    expect(f.level).toBe("");
    expect(f.is_free).toBe("all");
    expect(f.min_price).toBe("");
    expect(f.max_price).toBe("");
    expect(f.ordering).toBe("newest");
    expect(f.page).toBe(1);
  });

  it("parses all params", () => {
    const f = parseFilters(
      new URLSearchParams(
        "search=python&category=ai&level=beginner&is_free=free&min_price=1000&max_price=5000&ordering=price_asc&page=3",
      ),
    );
    expect(f.search).toBe("python");
    expect(f.category).toBe("ai");
    expect(f.level).toBe("beginner");
    expect(f.is_free).toBe("free");
    expect(f.min_price).toBe("1000");
    expect(f.max_price).toBe("5000");
    expect(f.ordering).toBe("price_asc");
    expect(f.page).toBe(3);
  });

  it("resets an invalid page to 1", () => {
    const f = parseFilters(new URLSearchParams("page=abc"));
    expect(f.page).toBe(1);
  });

  it("maps is_free=paid", () => {
    const f = parseFilters(new URLSearchParams("is_free=paid"));
    expect(f.is_free).toBe("paid");
  });
});

describe("buildApiParams", () => {
  it("returns only ordering and page for defaults", () => {
    expect(buildApiParams(parseFilters(new URLSearchParams("")))).toEqual({
      ordering: "newest",
      page: 1,
    });
  });

  it("trims and includes the search term", () => {
    const p = buildApiParams(parseFilters(new URLSearchParams("search=%20python%20")));
    expect(p.search).toBe("python");
  });

  it("includes the category slug", () => {
    const p = buildApiParams(parseFilters(new URLSearchParams("category=ai")));
    expect(p.category).toBe("ai");
  });

  it("maps is_free filter to a boolean param", () => {
    expect(buildApiParams(parseFilters(new URLSearchParams("is_free=free"))).is_free).toBe(true);
    expect(buildApiParams(parseFilters(new URLSearchParams("is_free=paid"))).is_free).toBe(false);
    expect(
      buildApiParams(parseFilters(new URLSearchParams("is_free=all"))).is_free,
    ).toBeUndefined();
  });

  it("converts price strings to numbers", () => {
    const p = buildApiParams(
      parseFilters(new URLSearchParams("min_price=1000&max_price=5000")),
    );
    expect(p.min_price).toBe(1000);
    expect(p.max_price).toBe(5000);
  });

  it("ignores empty price values", () => {
    const p = buildApiParams(parseFilters(new URLSearchParams("min_price=&max_price=")));
    expect(p.min_price).toBeUndefined();
    expect(p.max_price).toBeUndefined();
  });

  it("includes the level when set", () => {
    const p = buildApiParams(parseFilters(new URLSearchParams("level=advanced")));
    expect(p.level).toBe("advanced");
  });

  it("maps ordering tokens", () => {
    expect(
      buildApiParams(parseFilters(new URLSearchParams("ordering=price_desc"))).ordering,
    ).toBe("price_desc");
  });
});
