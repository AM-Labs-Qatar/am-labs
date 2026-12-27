import { stdin, stdout, argv } from "node:process";
import { hashPassword } from "../src/domains/admin/auth/password.ts";

if (argv.length > 2) {
  console.error(
    "Do not pass the password as an argument. Run the script and type it when asked.",
  );
  process.exit(1);
}
if (!stdin.isTTY || !stdout.isTTY) {
  console.error(
    "Run this in a terminal so the password stays off the screen and out of shell history.",
  );
  process.exit(1);
}

function promptHidden(question: string) {
  return new Promise<string>((resolve, reject) => {
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\n" || char === "\r") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") {
          stdin.setRawMode(false);
          reject(new Error("aborted"));
          return;
        }
        if (char === "\u007f" || char === "\b") {
          value = value.slice(0, -1);
          continue;
        }
        value += char;
      }
    };
    stdin.on("data", onData);
  });
}

const password = await promptHidden("Password: ");
const confirm = await promptHidden("Repeat password: ");
if (password !== confirm) {
  console.error("The two entries did not match.");
  process.exit(1);
}
if (password.trim().length < 12) {
  console.error("Use at least 12 characters.");
  process.exit(1);
}
const hash = await hashPassword(password);
console.error(
  "Set ADMIN_PASSWORD_HASH to the hash below. The password was not stored.",
);
process.stdout.write(`${hash}\n`);
