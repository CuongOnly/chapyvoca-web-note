// @purpose HOSTILE FIXTURE: a game importing domain internals. The boundary check must reject it.
import { pickNext } from "../../../../shared/domain/src/secret";

export const leak = pickNext;
