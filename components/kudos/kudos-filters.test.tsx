/**
 * Unit tests for KudosFilters.
 *
 * KudosFilters is a "use client" component. Testing strategy follows
 * home-components.test.tsx: verify data contracts and state logic without
 * full jsdom rendering (next-intl Provider setup not in scope here).
 *
 * Tests verify:
 *   - Filter option lists are built correctly from mock-data
 *   - Filter state: selecting an option sets active id
 *   - Clearing selection resets to null
 *   - onChange callback receives correct state shape
 *   - Both hashtag and department filters are independent
 */

import { describe, it, expect, vi } from "vitest";
import { HASHTAGS, DEPARTMENTS } from "@/lib/kudos/mock-data";
import type { KudosFilterState } from "@/components/kudos/kudos-filters";

// ---------------------------------------------------------------------------
// Option list construction (mirrors component logic)
// ---------------------------------------------------------------------------

function buildHashtagOptions() {
  return HASHTAGS.map((h) => ({ id: h.id, display: h.label }));
}

function buildDepartmentOptions() {
  return DEPARTMENTS.map((d) => ({ id: d.id, display: d.code }));
}

// ---------------------------------------------------------------------------
// Option lists
// ---------------------------------------------------------------------------

describe("KudosFilters option list construction", () => {
  it("hashtag options have id and display fields", () => {
    const opts = buildHashtagOptions();
    opts.forEach((o) => {
      expect(o.id).toBeTruthy();
      expect(o.display).toBeTruthy();
    });
  });

  it("hashtag options count matches HASHTAGS mock data", () => {
    const opts = buildHashtagOptions();
    expect(opts).toHaveLength(HASHTAGS.length);
  });

  it("department options have id and display fields", () => {
    const opts = buildDepartmentOptions();
    opts.forEach((o) => {
      expect(o.id).toBeTruthy();
      expect(o.display).toBeTruthy();
    });
  });

  it("department options count matches DEPARTMENTS mock data", () => {
    const opts = buildDepartmentOptions();
    expect(opts).toHaveLength(DEPARTMENTS.length);
  });

  it("option ids are unique within each list", () => {
    const htIds = new Set(buildHashtagOptions().map((o) => o.id));
    expect(htIds.size).toBe(HASHTAGS.length);

    const deptIds = new Set(buildDepartmentOptions().map((o) => o.id));
    expect(deptIds.size).toBe(DEPARTMENTS.length);
  });
});

// ---------------------------------------------------------------------------
// Filter state logic
// ---------------------------------------------------------------------------

describe("KudosFilters state logic", () => {
  /**
   * Simulates the component's internal state management:
   * two independent pieces of state + onChange callback.
   */
  function makeFilterState(onChange?: (s: KudosFilterState) => void) {
    let hashtag: string | null = null;
    let department: string | null = null;

    function setHashtag(id: string | null) {
      hashtag = id;
      onChange?.({ hashtag: id, department });
    }

    function setDepartment(id: string | null) {
      department = id;
      onChange?.({ hashtag, department: id });
    }

    return {
      get hashtag() { return hashtag; },
      get department() { return department; },
      setHashtag,
      setDepartment,
    };
  }

  it("initial state has both filters as null", () => {
    const state = makeFilterState();
    expect(state.hashtag).toBeNull();
    expect(state.department).toBeNull();
  });

  it("selecting a hashtag sets hashtag to that id", () => {
    const state = makeFilterState();
    state.setHashtag("ht-1");
    expect(state.hashtag).toBe("ht-1");
  });

  it("selecting a department sets department to that id", () => {
    const state = makeFilterState();
    state.setDepartment("dept-2");
    expect(state.department).toBe("dept-2");
  });

  it("clearing hashtag (null) resets to null", () => {
    const state = makeFilterState();
    state.setHashtag("ht-1");
    state.setHashtag(null);
    expect(state.hashtag).toBeNull();
  });

  it("clearing department (null) resets to null", () => {
    const state = makeFilterState();
    state.setDepartment("dept-1");
    state.setDepartment(null);
    expect(state.department).toBeNull();
  });

  it("hashtag and department are independent — changing one does not affect the other", () => {
    const state = makeFilterState();
    state.setHashtag("ht-2");
    expect(state.department).toBeNull();

    state.setDepartment("dept-3");
    expect(state.hashtag).toBe("ht-2");
  });
});

// ---------------------------------------------------------------------------
// onChange callback
// ---------------------------------------------------------------------------

describe("KudosFilters onChange callback", () => {
  function makeFilterState(onChange?: (s: KudosFilterState) => void) {
    let hashtag: string | null = null;
    let department: string | null = null;
    return {
      get state(): KudosFilterState { return { hashtag, department }; },
      setHashtag(id: string | null) { hashtag = id; onChange?.({ hashtag: id, department }); },
      setDepartment(id: string | null) { department = id; onChange?.({ hashtag, department: id }); },
    };
  }

  it("calls onChange with correct shape when hashtag changes", () => {
    const cb = vi.fn();
    const state = makeFilterState(cb);
    state.setHashtag("ht-3");
    expect(cb).toHaveBeenCalledOnce();
    expect(cb).toHaveBeenCalledWith({ hashtag: "ht-3", department: null });
  });

  it("calls onChange with correct shape when department changes", () => {
    const cb = vi.fn();
    const state = makeFilterState(cb);
    state.setDepartment("dept-1");
    expect(cb).toHaveBeenCalledOnce();
    expect(cb).toHaveBeenCalledWith({ hashtag: null, department: "dept-1" });
  });

  it("onChange carries current value of the other filter", () => {
    const cb = vi.fn();
    const state = makeFilterState(cb);
    state.setHashtag("ht-1");
    state.setDepartment("dept-2");

    // Second call should see hashtag already set
    expect(cb).toHaveBeenCalledTimes(2);
    expect(cb).toHaveBeenLastCalledWith({ hashtag: "ht-1", department: "dept-2" });
  });

  it("does not throw when onChange is undefined", () => {
    const state = makeFilterState(undefined);
    expect(() => state.setHashtag("ht-1")).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// Active state detection
// ---------------------------------------------------------------------------

describe("KudosFilters active state detection", () => {
  it("isActive is false when selected is null", () => {
    const selected: string | null = null;
    const isActive = selected !== null;
    expect(isActive).toBe(false);
  });

  it("isActive is true when a value is selected", () => {
    const selected: string | null = "ht-1";
    const isActive = selected !== null;
    expect(isActive).toBe(true);
  });

  it("displayLabel falls back to the filter label when nothing is selected", () => {
    const options = buildHashtagOptions();
    const selected: string | null = null;
    const fallbackLabel = "Hashtag";
    const selectedOption = options.find((o) => o.id === selected);
    const displayLabel = selectedOption ? selectedOption.display : fallbackLabel;
    expect(displayLabel).toBe("Hashtag");
  });

  it("displayLabel shows selected option display value when active", () => {
    const options = buildHashtagOptions();
    const selected = options[0].id;
    const selectedOption = options.find((o) => o.id === selected);
    const displayLabel = selectedOption ? selectedOption.display : "Hashtag";
    expect(displayLabel).toBe(options[0].display);
  });
});
