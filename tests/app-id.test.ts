import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { APP_ID } from "../src/main/app-id";

test("APP_ID equals the appId in electron-builder.yml", () => {
  const yml = readFileSync(
    join(__dirname, "..", "electron-builder.yml"),
    "utf8",
  );
  const match = yml.match(/^appId:\s*(\S+)\s*$/m);
  expect(match?.[1]).toBe(APP_ID);
});
