"use client";

import { useRef, useEffect } from "react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  isOpen: boolean;
  recentSearches: string[];
  onRecentSearchClick: (query: string) => void;
}

export function SearchInput({
  value,
  onChange,
  onSubmit,
  onFocus,
  onBlur,
  isOpen,
  recentSearches,
  onRecentSearchClick,
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit(value);
    } else if (e.key === "Escape") {
      inputRef.current?.blur();
      onBlur();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="relative max-w-2xl mx-auto">
      <label htmlFor="search-input" className="sr-only">
        Search products
      </label>
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-taupe size-5 pointer-events-none"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          id="search-input"
          type="search"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder="Search products..."
          className="w-full h-14 pl-12 pr-4 text-base bg-white border border-border rounded-xl transition-all focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none placeholder:text-taupe"
          autoComplete="off"
        />
      </div>

      {isOpen && recentSearches.length > 0 && (
        <ul
          id="recent-searches"
          role="listbox"
          aria-label="Recent searches"
          className="absolute top-full left-0 right-0 mt-2 bg-white border border-border rounded-xl shadow-lg overflow-hidden z-10 animate-in fade-in-0 zoom-in-95 duration-150"
        >
          <li className="px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-taupe border-b border-border">
            Recent Searches
          </li>
          {recentSearches.map((search) => (
            <li key={search} role="option" aria-selected="false">
              <button
                type="button"
                onClick={() => onRecentSearchClick(search)}
                onMouseDown={(e) => e.preventDefault()}
                className="w-full px-4 py-3 text-left body-base text-taupe hover:bg-cream transition-colors flex items-center gap-3"
              >
                <svg
                  className="text-gold size-4 flex-shrink-0"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <span>{search}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
