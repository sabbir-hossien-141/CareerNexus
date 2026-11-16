import React from 'react';
import { Search, Filter, X } from 'lucide-react';

interface Props {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  placeholder?: string;
  categoryFilter?: string;
  onCategoryChange?: (category: string) => void;
  categories?: string[];
  typeFilter?: string;
  onTypeChange?: (type: string) => void;
  types?: string[];
  onReset?: () => void;
}

export const SearchFilter: React.FC<Props> = ({
  searchTerm,
  onSearchChange,
  placeholder = 'Search by keyword, title, skill...',
  categoryFilter,
  onCategoryChange,
  categories = [],
  typeFilter,
  onTypeChange,
  types = [],
  onReset,
}) => {
  const hasActiveFilters = Boolean(searchTerm || (categoryFilter && categoryFilter !== 'ALL') || (typeFilter && typeFilter !== 'ALL'));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-9.5 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-slate-400 text-slate-800"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-2">
          {categories.length > 0 && onCategoryChange && (
            <select
              value={categoryFilter || 'ALL'}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}

          {types.length > 0 && onTypeChange && (
            <select
              value={typeFilter || 'ALL'}
              onChange={(e) => onTypeChange(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="ALL">All Types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}

          {hasActiveFilters && onReset && (
            <button
              onClick={onReset}
              className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
