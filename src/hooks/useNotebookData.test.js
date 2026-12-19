import { beforeEach, describe, expect, test, vi } from "vitest";

// Minimal in-memory hook runtime so the hook can run without a DOM.
const runtime = vi.hoisted(() => ({ slots: [], index: 0, effects: [] }));

vi.mock("react", () => ({
  useState: (initial) => {
    const i = runtime.index++;
    if (!(i in runtime.slots)) runtime.slots[i] = initial;
    return [runtime.slots[i], (v) => { runtime.slots[i] = typeof v === "function" ? v(runtime.slots[i]) : v; }];
  },
  useRef: (initial) => {
    const i = runtime.index++;
    if (!(i in runtime.slots)) runtime.slots[i] = { current: initial };
    return runtime.slots[i];
  },
  useCallback: (fn, deps) => {
    const i = runtime.index++;
    const prev = runtime.slots[i];
    if (prev && prev.deps.every((d, n) => Object.is(d, deps[n]))) return prev.fn;
    runtime.slots[i] = { fn, deps };
    return fn;
  },
  useEffect: (fn) => { runtime.index++; runtime.effects.push(fn); },
}));

const sourceFilter = vi.hoisted(() => vi.fn());
vi.mock("@/api/base44Client", () => ({
  base44: { entities: { Source: { filter: sourceFilter } } },
}));

import { useNotebookData } from "./useNotebookData";

function useRender(notebookId) {
  runtime.index = 0;
  runtime.effects = [];
  return useNotebookData(notebookId);
}

describe("useNotebookData.reloadSources", () => {
  beforeEach(() => {
    runtime.slots = [];
    sourceFilter.mockReset();
  });

  test("ignores a sources reload that finishes after navigating to another notebook", async () => {
    let resolveSources;
    sourceFilter.mockReturnValue(new Promise((r) => { resolveSources = r; }));

    const first = useRender("nb-a");
    const pending = first.reloadSources();

    // Navigate to another notebook before the request finishes.
    useRender("nb-b");
    resolveSources({ items: [{ id: "stale-source-from-a" }] });
    await pending;

    const after = useRender("nb-b");
    expect(after.sources).toEqual([]);
  });

  test("applies a sources reload for the current notebook", async () => {
    sourceFilter.mockResolvedValue({ items: [{ id: "s1" }] });

    const hook = useRender("nb-a");
    await hook.reloadSources();

    expect(useRender("nb-a").sources).toEqual([{ id: "s1" }]);
  });
});
