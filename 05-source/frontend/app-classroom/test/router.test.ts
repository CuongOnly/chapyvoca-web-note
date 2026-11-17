// @purpose Tiny router: path → route id (unknown paths go home).
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { routeOf } from "../src/app/router";

describe("routeOf", () => {
  it.each([
    ["/", "home"], ["/lop-hoc", "classroom"], ["/lop-hoc/", "classroom"], ["/app", "classroom"], ["/console", "classroom"],
    ["/stage", "classroom"], ["/STAGE", "classroom"], ["/mua-goi", "checkout"], ["/Mua-Goi/", "checkout"], ["/admin", "home"], ["/../stage", "home"], ["", "home"],
  ])("%s → %s", (path, route) => {
    expect(routeOf(path)).toBe(route);
  });
});
