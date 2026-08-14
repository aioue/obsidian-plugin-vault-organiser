import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDatedNoteBasename,
  formatDatePrefix,
  isUntitledBasename,
  resolveUniqueDatedPath,
  shouldInterceptNewMarkdownBasename,
} from "../src/newfile-logic.ts";

describe("formatDatePrefix", () => {
  it("formats YYYY-MM-DD_", () => {
    assert.equal(formatDatePrefix(new Date("2026-08-14T12:00:00")), "2026-08-14_");
  });
});

describe("buildDatedNoteBasename", () => {
  const prefix = "2026-08-14_";

  it("uses date-only basename for Untitled", () => {
    assert.equal(buildDatedNoteBasename("Untitled", prefix), prefix);
    assert.equal(buildDatedNoteBasename("Untitled 2", prefix), prefix);
  });

  it("prepends date to a custom basename", () => {
    assert.equal(buildDatedNoteBasename("meeting-notes", prefix), "2026-08-14_meeting-notes");
  });
});

describe("isUntitledBasename", () => {
  it("matches Obsidian default new file names", () => {
    assert.equal(isUntitledBasename("Untitled"), true);
    assert.equal(isUntitledBasename("Untitled 3"), true);
    assert.equal(isUntitledBasename("2026-08-14_"), false);
  });
});

describe("shouldInterceptNewMarkdownBasename", () => {
  it("intercepts missing and Untitled names only", () => {
    assert.equal(shouldInterceptNewMarkdownBasename(undefined), true);
    assert.equal(shouldInterceptNewMarkdownBasename("Untitled.md"), true);
    assert.equal(shouldInterceptNewMarkdownBasename("meeting-notes.md"), false);
  });
});

describe("resolveUniqueDatedPath", () => {
  it("appends counter when path already exists", () => {
    const taken = new Set([
      "scratch/2026-08-14_.md",
      "scratch/2026-08-14_ 1.md",
      "scratch/2026-08-14_ 2.md",
    ]);
    const path = resolveUniqueDatedPath("scratch", "2026-08-14_", (p) => taken.has(p));
    assert.equal(path, "scratch/2026-08-14_ 3.md");
  });
});
