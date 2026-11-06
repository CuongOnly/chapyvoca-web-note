/**
 * @file 05-source/backend/server/src/cli/prompt.ts
 * @purpose Hỏi trong terminal cho công cụ dòng lệnh của server; ô mật khẩu không hiện ký tự
 * @exports ask, askHidden
 * @reuses node:readline
 * @standards SEC-01 (mật khẩu không hiện, không log)
 * @change openspec/changes/add-admin-console
 */
import { createInterface } from "node:readline";

const CTRL_C = "\u0003";
const BACKSPACE = new Set(["\u007f", "\b"]);
const INTERRUPTED = 130;

/** Hỏi một dòng (hiện chữ). */
export function ask(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => { rl.question(question, (a) => { rl.close(); resolve(a.trim()); }); });
}

/** Hỏi một dòng không hiện chữ. */
export function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (ch: string): void => {
      if (ch === CTRL_C) { process.stdout.write("\n"); process.exit(INTERRUPTED); }
      if (ch === "\r" || ch === "\n") {
        stdin.setRawMode(false); stdin.pause(); stdin.off("data", onData);
        process.stdout.write("\n");
        resolve(value);
        return;
      }
      value = BACKSPACE.has(ch) ? value.slice(0, -1) : value + ch;
    };
    stdin.on("data", onData);
  });
}
