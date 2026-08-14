import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { shouldSkipFolderForNewNoteAutomation } from "../src/notetemplate-logic.ts";

describe("shouldSkipFolderForNewNoteAutomation", () => {
  it("skips templates and scratch by default", () => {
    assert.equal(shouldSkipFolderForNewNoteAutomation("templates"), true);
    assert.equal(shouldSkipFolderForNewNoteAutomation("scratch"), true);
    assert.equal(shouldSkipFolderForNewNoteAutomation("personal"), false);
  });

  it("respects an empty exclude list", () => {
    assert.equal(shouldSkipFolderForNewNoteAutomation("scratch", []), false);
  });
});
