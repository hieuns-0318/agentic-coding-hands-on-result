"use client";

/**
 * Shared filter state for the Kudos board. The Highlight carousel and the
 * All-Kudos feed both read this so selecting a hashtag / department narrows
 * BOTH sections and resets feed pagination (spec B).
 *
 * useKudosFilters() returns null when no provider is mounted (e.g. unit tests
 * that render a component standalone), so consumers must null-check and simply
 * skip re-querying in that case.
 */

import { createContext, useContext, useState, type ReactNode } from "react";

export interface KudosFilterValue {
  hashtagId: string | null;
  departmentId: string | null;
  setHashtag: (id: string | null) => void;
  setDepartment: (id: string | null) => void;
}

const KudosFilterContext = createContext<KudosFilterValue | null>(null);

export function KudosFilterProvider({ children }: { children: ReactNode }) {
  const [hashtagId, setHashtagId] = useState<string | null>(null);
  const [departmentId, setDepartmentId] = useState<string | null>(null);

  return (
    <KudosFilterContext.Provider
      value={{
        hashtagId,
        departmentId,
        setHashtag: setHashtagId,
        setDepartment: setDepartmentId,
      }}
    >
      {children}
    </KudosFilterContext.Provider>
  );
}

/** Filter context, or null when rendered without a provider. */
export function useKudosFilters(): KudosFilterValue | null {
  return useContext(KudosFilterContext);
}
