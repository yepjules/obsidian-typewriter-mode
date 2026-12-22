/**
 * Tests for selectors.ts
 *
 * `getEditorDom`, `getScrollDom`, and `getSizerDom` scope all lookups directly
 * to the given EditorView (`view.dom`, `view.scrollDOM`, and
 * `view.scrollDOM.querySelector(".cm-sizer")`) so split panes never cross-talk.
 */

import { describe, expect, test } from "bun:test";
import { getEditorDom, getScrollDom, getSizerDom } from "@/cm6/selectors";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeView(sizerReturnValue: HTMLElement | null = null) {
  const sizerCalls: string[] = [];
  const dom = { id: "editor" } as unknown as HTMLElement;
  const scrollDOM = {
    id: "scroller",
    querySelector: (selector: string) => {
      sizerCalls.push(selector);
      return sizerReturnValue;
    },
  } as unknown as HTMLElement;
  const view = {
    dom,
    scrollDOM,
    _sizerCalls: sizerCalls,
  } as any;
  return view;
}

// ---------------------------------------------------------------------------
// getEditorDom
// ---------------------------------------------------------------------------

describe("getEditorDom", () => {
  test("returns view.dom directly", () => {
    const view = makeView();
    expect(getEditorDom(view)).toBe(view.dom);
  });
});

// ---------------------------------------------------------------------------
// getScrollDom
// ---------------------------------------------------------------------------

describe("getScrollDom", () => {
  test("returns view.scrollDOM directly", () => {
    const view = makeView();
    expect(getScrollDom(view)).toBe(view.scrollDOM);
  });
});

// ---------------------------------------------------------------------------
// getSizerDom
// ---------------------------------------------------------------------------

describe("getSizerDom", () => {
  test("queries view.scrollDOM for .cm-sizer", () => {
    const view = makeView();
    getSizerDom(view);
    expect(view._sizerCalls).toEqual([".cm-sizer"]);
  });

  test("returns the element found by scrollDOM.querySelector", () => {
    const fakeEl = { id: "sizer" } as unknown as HTMLElement;
    const view = makeView(fakeEl);
    expect(getSizerDom(view)).toBe(fakeEl);
  });

  test("returns null when scrollDOM.querySelector returns null", () => {
    const view = makeView(null);
    expect(getSizerDom(view)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// View scoping
// ---------------------------------------------------------------------------

describe("view scoping", () => {
  test("returns distinct elements for editor, scroller, and sizer", () => {
    const fakeSizer = { id: "sizer" } as unknown as HTMLElement;
    const view = makeView(fakeSizer);
    expect(getEditorDom(view)).not.toBe(getScrollDom(view));
    expect(getScrollDom(view)).not.toBe(getSizerDom(view));
    expect(getEditorDom(view)).not.toBe(getSizerDom(view));
  });
});
