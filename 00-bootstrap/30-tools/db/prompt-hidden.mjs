/**
 * @file 00-bootstrap/30-tools/db/prompt-hidden.mjs
 * @purpose Hỏi người dùng trong terminal; ô mật khẩu không hiện ký tự (raw mode) — dùng chung cho các công cụ cài đặt
 * @exports ask, askHidden
 * @reuses node:readline
 * @standards SEC-01 (mật khẩu không hiện, không log)
 * @change openspec/changes/add-admin-console
 */
import { createInterface } from "node:readline";

/** Hỏi một dòng (hiện chữ). */
export function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (a) => { rl.close(); resolve(a.trim()); }));
}

/** Hỏi một dòng không hiện chữ (Enter để xong, Ctrl+C để huỷ). */
export function askHidden(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const stdin = process.stdin;
    let value = "";
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (ch) => {
      if (ch === "\u0003") { process.stdout.write("\n"); process.exit(130); }
      if (ch === "\r" || ch === "\n") {
        stdin.setRawMode?.(false); stdin.pause(); stdin.off("data", onData);
        process.stdout.write("\n");
        resolve(value);
        return;
      }
      if (ch === "\u007f" || ch === "\b") { value = value.slice(0, -1); return; }
      value += ch;
    };
    stdin.on("data", onData);
  });
}
