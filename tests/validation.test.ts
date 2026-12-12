import { test } from "node:test";
import assert from "node:assert/strict";
import { validPost } from "../lib/validation.ts";
test("validates names and messages at Unicode boundaries", () => {
    assert.equal(validPost("Alex", "a".repeat(280)), true);
    assert.equal(validPost("Alex", "😀".repeat(280)), true);
    assert.equal(validPost("Alex", "😀".repeat(281)), false);
    assert.equal(validPost("x".repeat(51), "Hi"), false);
});
test("rejects empty or whitespace-only input", () => {
    for (const [n, m] of [
        ["", "Hi"],
        ["  ", "Hi"],
        ["Alex", ""],
        ["Alex", " \n "],
    ])
        assert.equal(validPost(n, m), false);
});
