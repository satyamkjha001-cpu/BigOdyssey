import { expect, it } from "vitest";
import { LANGUAGES, playable } from "./languages";

it("offers only JavaScript on a public site, and all languages while developing", () => {
  expect(playable("production")).toEqual(["javascript"]);
  expect(playable("development")).toEqual(LANGUAGES);
});
