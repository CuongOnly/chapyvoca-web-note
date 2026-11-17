/**
 * @file 05-source/frontend/app-classroom/test/asset-loader.dom.test.ts
 * @purpose Host nạp sẵn ảnh câu hỏi (ADR-0020): chỉ ảnh có trong media, mỗi mã một URL, ảnh thiếu → null, release() thu hồi mọi URL và cổng trả null
 * @exports -
 * @reuses host/asset-loader
 * @standards CC-13, rule 4
 * @change openspec/changes/add-picture-match
 */
import type { PairsQuestion, QuestionId } from "@classplay/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { assetIdsOf, createAssetLoader } from "../src/host/asset-loader";

const rt = (text: string) => ({ text, format: "plain" as const });
const q = (media: PairsQuestion["media"]): PairsQuestion => ({ id: "q" as QuestionId, kind: "pairs", subject: "english", gradeBand: "g3-5", difficulty: 1, bloom: "remember", prompt: rt("?"), explanation: rt("."), source: "teacher", pairs: [{ left: rt("a"), right: rt("b") }, { left: rt("c"), right: rt("d") }], ...(media ? { media } : {}) }); // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake

afterEach(() => { vi.restoreAllMocks(); });

describe("Host asset loader", () => {
  it("loads each image once, revokes on release", async () => {
    let n = 0;
    const create = vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:test/${String((n += 1))}`);
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    const questions = [q([{ kind: "image", assetId: "img-a", alt: "A" }, { kind: "image", assetId: "img-b", alt: "B" }]), q([{ kind: "image", assetId: "img-a", alt: "A" }]), q(undefined)];
    expect(assetIdsOf(questions)).toEqual(["img-a", "img-b"]);
    const store = new Map([["img-a", new Blob(["x"], { type: "image/png" })]]);
    const loader = createAssetLoader((id) => Promise.resolve(store.get(id)));
    await loader.load(questions);
    expect(loader.port.url("img-a")).toBe("blob:test/1");
    expect(loader.port.url("img-b")).toBeNull(); // không có trong kho
    expect(create).toHaveBeenCalledTimes(1);
    loader.release();
    expect(revoke).toHaveBeenCalledWith("blob:test/1");
    expect(loader.port.url("img-a")).toBeNull();
  });
});
