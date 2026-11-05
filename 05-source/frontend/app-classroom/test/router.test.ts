// @purpose Tiny router: path → route id (unknown paths go home).
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { routeOf } from "../src/app/router";

describe("routeOf", () => {
  it.each([
    ["/", "home"], ["/lop-hoc", "console"], ["/lop-hoc/", "console"], ["/app", "console"], ["/console", "console"],
    ["/stage", "stage"], ["/STAGE", "stage"], ["/admin", "home"], ["/../stage", "home"], ["", "home"],
  ])("%s → %s", (path, route) => {
    expect(routeOf(path)).toBe(route);
  });
});
