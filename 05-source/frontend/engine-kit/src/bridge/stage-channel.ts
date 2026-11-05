/**
 * @file 05-source/frontend/engine-kit/src/bridge/stage-channel.ts
 * @purpose Typed BroadcastChannel Console⇄Stage; every incoming/outgoing message is validated, roster reduced to StudentPublic
 * @exports ShellState, StageMessage, StageChannel, BroadcastChannelLike, createStageChannel, toStudentPublic, isShellState
 * @reuses contracts (StudentPublic, GradeBand), i18n/dictionary (isLocale)
 * @standards SEC-03, TS-03, CC-04
 * @change openspec/changes/host-shell
 */
import type { GradeBand, StudentId, StudentPublic, TeamId } from "@classplay/contracts";
import { isLocale, type Locale } from "../i18n/dictionary";

/** Shell state the Stage mirrors. */
export interface ShellState {
  readonly locale: Locale;
  readonly gradeBand: GradeBand;
  readonly scheme: "light" | "dark";
  readonly quiet: boolean;
}

/** Messages between Console and Stage (versioned; anything else is dropped). */
export type StageMessage =
  | { readonly v: 1; readonly type: "shell.state"; readonly state: ShellState }
  | { readonly v: 1; readonly type: "stage.hello" }
  | { readonly v: 1; readonly type: "roster.set"; readonly students: readonly StudentPublic[] };

/** The part of BroadcastChannel we use (injectable for tests). */
export interface BroadcastChannelLike {
  postMessage(data: unknown): void;
  addEventListener(type: "message", handler: (event: { readonly data: unknown }) => void): void;
  removeEventListener(type: "message", handler: (event: { readonly data: unknown }) => void): void;
  close(): void;
}

/** Console⇄Stage channel. */
export interface StageChannel {
  post(message: StageMessage): void;
  /** Returns unsubscribe. Invalid messages never reach listeners. */
  subscribe(listener: (message: StageMessage) => void): () => void;
  close(): void;
}

const CHANNEL = "classplay-stage";
const BANDS: readonly string[] = ["preschool", "g1-2", "g3-5", "g6-9", "g10-11"];

const isRecord = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
const field = (o: Readonly<Record<string, unknown>>, k: string): unknown => Object.getOwnPropertyDescriptor(o, k)?.value;
const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 200;
const isStudentId = (v: unknown): v is StudentId => nonEmpty(v);
const isTeamId = (v: unknown): v is TeamId => nonEmpty(v);
const isBand = (v: unknown): v is GradeBand => typeof v === "string" && BANDS.includes(v);

/** Copies only id, displayName, avatarId, teamId (SEC-03); undefined when a required field is missing. */
export function toStudentPublic(input: unknown): StudentPublic | undefined {
  if (!isRecord(input)) return undefined;
  const id = field(input, "id");
  const displayName = field(input, "displayName");
  const avatarId = field(input, "avatarId");
  const teamId = field(input, "teamId");
  if (!isStudentId(id) || !nonEmpty(displayName) || !nonEmpty(avatarId)) return undefined;
  return isTeamId(teamId) ? { id, displayName, avatarId, teamId } : { id, displayName, avatarId };
}

/** Validates a ShellState coming from another window. */
export function isShellState(v: unknown): v is ShellState {
  if (!isRecord(v)) return false;
  const scheme = field(v, "scheme");
  return isLocale(field(v, "locale")) && isBand(field(v, "gradeBand")) && (scheme === "light" || scheme === "dark")
    && typeof field(v, "quiet") === "boolean";
}

/** Parse untrusted data into a StageMessage (copying only known fields), or undefined. */
function parse(data: unknown): StageMessage | undefined {
  if (!isRecord(data) || field(data, "v") !== 1) return undefined;
  const type = field(data, "type");
  if (type === "stage.hello") return { v: 1, type };
  const state = field(data, "state");
  if (type === "shell.state" && isShellState(state)) {
    return { v: 1, type, state: { locale: state.locale, gradeBand: state.gradeBand, scheme: state.scheme, quiet: state.quiet } };
  }
  const students = field(data, "students");
  if (type === "roster.set" && Array.isArray(students)) {
    return { v: 1, type, students: students.map(toStudentPublic).filter((s): s is StudentPublic => s !== undefined) };
  }
  return undefined;
}

const defaultFactory = (name: string): BroadcastChannelLike => new BroadcastChannel(name);

/** BroadcastChannel-backed Console⇄Stage channel; `factory` injectable for tests. */
export function createStageChannel(factory: (name: string) => BroadcastChannelLike = defaultFactory): StageChannel {
  const bc = factory(CHANNEL);
  const listeners = new Set<(message: StageMessage) => void>();
  const onMessage = (event: { readonly data: unknown }): void => {
    const message = parse(event.data);
    if (message) for (const l of listeners) l(message);
  };
  bc.addEventListener("message", onMessage);
  return {
    post(message) {
      const clean = parse(message); // sanitise outgoing too: SEC-03 holds even if a caller passes extra fields
      if (clean) bc.postMessage(clean);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    close() {
      bc.removeEventListener("message", onMessage);
      listeners.clear();
      bc.close();
    },
  };
}
