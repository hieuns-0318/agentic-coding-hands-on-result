/**
 * KudosFilters — two shadcn dropdown-menu filters: Hashtag + Phòng ban.
 *
 * MoMorph design values (screen MaZUn5xHXZ, spec B.1.1/B.1.2):
 *   Filter button: border 1px solid #2E3940  border-radius 8px
 *                  bg transparent  padding 8px 16px  gap 8px
 *                  Montserrat 700 14px/20px #FFFFFF
 *   Active state: border-color #FFEA9E  color #FFEA9E
 *   Chevron: 16×16px (icon-triangle-down.svg)
 *   Dropdown: bg #0B1317  border 1px solid #2E3940  border-radius 8px
 *   Item: Montserrat 400 14px/20px #FFFFFF  padding 8px 16px
 *   Item active: color #FFEA9E
 *
 * Options come from the server (real hashtag/department rows). Selection is
 * stored in the shared KudosFilterProvider so it narrows both the highlight
 * carousel and the feed; falls back to local state when no provider is mounted.
 */

"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Hashtag, Department } from "@/lib/kudos/types";
import { useKudosFilters } from "@/lib/kudos/kudos-filter-context";

export interface KudosFilterState {
  hashtag: string | null;
  department: string | null;
}

interface KudosFiltersProps {
  hashtags?: Hashtag[];
  departments?: Department[];
  /** Optional extra callback fired alongside the shared filter update. */
  onChange?: (state: KudosFilterState) => void;
}

interface FilterDropdownProps {
  label: string;
  options: { id: string; display: string }[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}

function FilterDropdown({
  label,
  options,
  selected,
  onSelect,
}: FilterDropdownProps) {
  const selectedOption = options.find((o) => o.id === selected);
  const displayLabel = selectedOption ? selectedOption.display : label;
  const isActive = selected !== null;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn("kudos-filter__btn", isActive && "kudos-filter__btn--active")}
          aria-label={`Lọc theo ${label}`}
          aria-haspopup="listbox"
          aria-expanded="false"
        >
          <span className="kudos-filter__label">{displayLabel}</span>
          <Image
            src="/kudos/icon-triangle-down.svg"
            alt=""
            width={16}
            height={16}
            aria-hidden="true"
            className={cn(
              "kudos-filter__chevron",
              isActive && "kudos-filter__chevron--active",
            )}
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="kudos-filter__dropdown"
        align="end"
        sideOffset={4}
      >
        {/* "All" option — clears the filter */}
        <DropdownMenuItem
          className={cn(
            "kudos-filter__item",
            selected === null && "kudos-filter__item--active",
          )}
          onSelect={() => onSelect(null)}
        >
          {label}
        </DropdownMenuItem>
        {options.map((opt) => (
          <DropdownMenuItem
            key={opt.id}
            className={cn(
              "kudos-filter__item",
              selected === opt.id && "kudos-filter__item--active",
            )}
            onSelect={() => onSelect(opt.id)}
          >
            {opt.display}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function KudosFilters({
  hashtags = [],
  departments = [],
  onChange,
}: KudosFiltersProps) {
  const t = useTranslations("Kudos");
  const filters = useKudosFilters();

  // Local fallback when no provider is mounted (standalone / tests).
  const [localHashtag, setLocalHashtag] = useState<string | null>(null);
  const [localDept, setLocalDept] = useState<string | null>(null);

  const hashtag = filters ? filters.hashtagId : localHashtag;
  const department = filters ? filters.departmentId : localDept;

  function handleHashtagChange(id: string | null) {
    if (filters) filters.setHashtag(id);
    else setLocalHashtag(id);
    onChange?.({ hashtag: id, department });
  }

  function handleDepartmentChange(id: string | null) {
    if (filters) filters.setDepartment(id);
    else setLocalDept(id);
    onChange?.({ hashtag, department: id });
  }

  const hashtagOptions = hashtags.map((h) => ({ id: h.id, display: h.label }));
  const departmentOptions = departments.map((d) => ({ id: d.id, display: d.code }));

  return (
    <div className="kudos-filters">
      <FilterDropdown
        label={t("filterHashtag")}
        options={hashtagOptions}
        selected={hashtag}
        onSelect={handleHashtagChange}
      />
      <FilterDropdown
        label={t("filterDepartment")}
        options={departmentOptions}
        selected={department}
        onSelect={handleDepartmentChange}
      />
    </div>
  );
}
