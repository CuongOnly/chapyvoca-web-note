// @purpose Tiny router: path → route id (unknown paths go home); lớp học đã đóng (retire-classroom): /lop-hoc, /remote, /dieu-khien, /app, /console, /stage → trò chơi
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { isRetired, routeOf } from "../src/app/router";

describe("routeOf", () => {
  it.each([
    ["/", "home"], ["/lop-hoc", "arcade"], ["/lop-hoc/", "arcade"], ["/app", "arcade"], ["/console", "arcade"], ["/remote", "arcade"], ["/dieu-khien", "arcade"],
    ["/stage", "arcade"], ["/STAGE", "arcade"], ["/tro-choi", "arcade"], ["/mua-goi", "checkout"], ["/Mua-Goi/", "checkout"], ["/admin", "home"], ["/../stage", "home"], ["", "home"],
  ])("%s → %s", (path, route) => {
    expect(routeOf(path)).toBe(route);
  });
});

describe("isRetired", () => {
  it("marks every old classroom path so the address is replaced by /tro-choi", () => {
    for (const p of ["/lop-hoc", "/LOP-HOC/", "/remote", "/dieu-khien", "/app", "/console", "/stage"]) expect(isRetired(p), p).toBe(true);
    for (const p of ["/", "/tro-choi", "/hoc", "/lop-hoc-them"]) expect(isRetired(p), p).toBe(false);
  });
});
