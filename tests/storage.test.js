import test from "node:test";
import assert from "node:assert/strict";
import { clearHivaValues, readValue, removeValue, writeValue } from "../src/core/storage.js";

function createStorage() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test("stores and reads JSON values with the Hiva prefix", () => {
  globalThis.window = { localStorage: createStorage(), sessionStorage: createStorage() };
  assert.equal(writeValue("settings", { theme: "dark" }), true);
  assert.deepEqual(readValue("settings"), { theme: "dark" });
  assert.equal(window.localStorage.getItem("hiva.settings"), '{"theme":"dark"}');
});

test("supports plain text values", () => {
  globalThis.window = { localStorage: createStorage(), sessionStorage: createStorage() };
  assert.equal(writeValue("draft", "hello", { json: false }), true);
  assert.equal(readValue("draft", { json: false }), "hello");
});

test("returns fallback for malformed JSON and missing storage", () => {
  globalThis.window = { localStorage: createStorage(), sessionStorage: createStorage() };
  window.localStorage.setItem("hiva.bad", "{");
  assert.deepEqual(readValue("bad", { fallback: [] }), []);
  delete globalThis.window;
  assert.equal(readValue("missing", { fallback: "safe" }), "safe");
});

test("removes one value and clears only Hiva-prefixed values", () => {
  const localStorage = createStorage();
  globalThis.window = { localStorage, sessionStorage: createStorage() };
  writeValue("one", 1);
  localStorage.setItem("other-app", "keep");
  assert.equal(removeValue("one"), true);
  writeValue("two", 2);
  assert.equal(clearHivaValues(), true);
  assert.equal(localStorage.getItem("hiva.two"), null);
  assert.equal(localStorage.getItem("other-app"), "keep");
});
