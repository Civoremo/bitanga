import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { clamp01, useScrollVars } from "./useScrollVars";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useScrollVars", () => {
  it("runs once on mount with the frame details", () => {
    const callback = vi.fn();
    renderHook(() => useScrollVars(callback));
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback.mock.calls[0][0]).toMatchObject({
      reduced: false,
      viewportHeight: window.innerHeight,
    });
  });

  it("throttles scroll events to one call per animation frame", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    const callback = vi.fn();
    renderHook(() => useScrollVars(callback));
    callback.mockClear();

    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));
    expect(frames).toHaveLength(1);
    expect(callback).not.toHaveBeenCalled();

    frames[0](0);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("registers passive listeners and removes them on unmount", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderHook(() => useScrollVars(() => {}));

    const scrollAdd = add.mock.calls.find(([type]) => type === "scroll");
    expect(scrollAdd?.[2]).toEqual({ passive: true });
    expect(add.mock.calls.some(([type]) => type === "pointermove")).toBe(
      false
    );

    unmount();
    const removed = remove.mock.calls.map(([type]) => type);
    expect(removed).toContain("scroll");
    expect(removed).toContain("resize");
  });
});

describe("clamp01", () => {
  it("clamps into 0..1", () => {
    expect(clamp01(-2)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(3)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });
});
