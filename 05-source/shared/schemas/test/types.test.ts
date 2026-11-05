// @purpose Compile-time guarantee: parsed shapes equal the frozen contracts types (a drift fails typecheck).
// @standards TS-01, TS-03
import type { Question, StudentId } from "@classplay/contracts";
import { describe, expectTypeOf, it } from "vitest";
import type { z } from "zod";
import type { questionSchema, studentIdSchema } from "../src/index";

describe("schemas match contracts", () => {
  it("question output is contracts.Question", () => {
    expectTypeOf<z.output<typeof questionSchema>>().toEqualTypeOf<Question>();
  });
  it("student id output is the branded StudentId", () => {
    expectTypeOf<z.output<typeof studentIdSchema>>().toEqualTypeOf<StudentId>();
  });
});
