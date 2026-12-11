"use client";

import React from "react";

export interface FilterBucket {
  label: string;
  count: number;
}

interface CabFilterSidebarProps {
  cabTypes: FilterBucket[];
  cabModels: FilterBucket[];
  fuelTypes: FilterBucket[];
  selectedTypes: string[];
  selectedModels: string[];
  selectedFuels: string[];
  onToggleType: (value: string) => void;
  onToggleModel: (value: string) => void;
  onToggleFuel: (value: string) => void;
  onClearAll: () => void;
}

export default function CabFilterSidebar({
  cabTypes,
  cabModels,
  fuelTypes,
  selectedTypes,
  selectedModels,
  selectedFuels,
  onToggleType,
  onToggleModel,
  onToggleFuel,
  onClearAll,
}: CabFilterSidebarProps) {
  const hasActiveFilters =
    selectedTypes.length > 0 ||
    selectedModels.length > 0 ||
    selectedFuels.length > 0;

  return (
    <aside
      aria-label="Cab filters"
      className="w-full shrink-0 lg:w-64"
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            Select Filters
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-bold text-[#1d7dfa] hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-6">
          {/* Cab Type Group */}
          <FilterGroup
            title="Cab Type"
            buckets={cabTypes}
            selected={selectedTypes}
            onToggle={onToggleType}
            uppercaseLabel
          />

          {/* Cab Model Group */}
          <FilterGroup
            title="Cab Model"
            buckets={cabModels}
            selected={selectedModels}
            onToggle={onToggleModel}
          />

          {/* Fuel Type Group */}
          <FilterGroup
            title="Fuel Type"
            buckets={fuelTypes}
            selected={selectedFuels}
            onToggle={onToggleFuel}
          />
        </div>
      </div>
    </aside>
  );
}

interface FilterGroupProps {
  title: string;
  buckets: FilterBucket[];
  selected: string[];
  onToggle: (value: string) => void;
  uppercaseLabel?: boolean;
}

function FilterGroup({
  title,
  buckets,
  selected,
  onToggle,
  uppercaseLabel = false,
}: FilterGroupProps) {
  if (buckets.length === 0) return null;

  return (
    <div>
      <h3 className="mb-3 text-sm font-extrabold text-slate-800">{title}</h3>
      <ul className="space-y-2.5">
        {buckets.map((bucket) => {
          const checked = selected.includes(bucket.label);
          return (
            <li key={bucket.label}>
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-medium text-slate-600 select-none hover:text-slate-900 sm:text-[13px]">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(bucket.label)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#1d7dfa]"
                  />
                  <span className={uppercaseLabel ? "uppercase" : ""}>
                    {bucket.label}
                  </span>
                </span>
                <span className="text-xs text-slate-400">({bucket.count})</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}