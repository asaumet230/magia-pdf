'use client';

import { ChevronDown, Search, Filter, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button, Input } from '@/components/ui';
import {
  CatalogFilterSchema,
  CatalogSelectedFilters,
  getActiveFilterCount,
} from '@/helpers/catalog';

interface CatalogFiltersProps {
  searchQuery: string;
  filterSchema: CatalogFilterSchema;
  selectedFilters: CatalogSelectedFilters;
  onSearchChange: (value: string) => void;
  onToggleCategory: (value: string) => void;
  onToggleTag: (value: string) => void;
  onToggleAttribute: (name: string, value: string) => void;
  onClearFilters: () => void;
}

export function CatalogFilters({
  searchQuery,
  filterSchema,
  selectedFilters,
  onSearchChange,
  onToggleCategory,
  onToggleTag,
  onToggleAttribute,
  onClearFilters,
}: CatalogFiltersProps) {
  const [showFilters, setShowFilters] = useState(true);
  const activeFilterCount = getActiveFilterCount(selectedFilters);
  const hasFilters =
    filterSchema.categories.length > 0 ||
    filterSchema.tags.length > 0 ||
    Object.keys(filterSchema.attributes).length > 0;

  const filterItems = useMemo(() => {
    const items: Array<{
      key: string;
      title: string;
      options: string[];
      selected: string[];
      onToggle: (value: string) => void;
    }> = [];

    if (filterSchema.categories.length > 0) {
      items.push({
        key: 'categories',
        title: 'Categorías',
        options: filterSchema.categories,
        selected: selectedFilters.categories,
        onToggle: onToggleCategory,
      });
    }

    if (filterSchema.tags.length > 0) {
      items.push({
        key: 'tags',
        title: 'Etiquetas',
        options: filterSchema.tags,
        selected: selectedFilters.tags,
        onToggle: onToggleTag,
      });
    }

    Object.entries(filterSchema.attributes).forEach(([name, options]) => {
      items.push({
        key: `attr-${name}`,
        title: name,
        options,
        selected: selectedFilters.attributes[name] || [],
        onToggle: (value) => onToggleAttribute(name, value),
      });
    });

    return items;
  }, [
    filterSchema.attributes,
    filterSchema.categories,
    filterSchema.tags,
    onToggleAttribute,
    onToggleCategory,
    onToggleTag,
    selectedFilters.attributes,
    selectedFilters.categories,
    selectedFilters.tags,
  ]);

  return (
    <div className="w-full space-y-4">
      {/* Barra de búsqueda y botones */}
      <div className="rounded-2xl md:rounded-3xl border-2 border-slate-200 bg-white shadow-[0_22px_60px_rgba(15,23,42,0.14)] p-4 md:p-6 space-y-3 md:space-y-4">
        {/* Input de búsqueda y botones */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Input de búsqueda */}
          <div className="relative flex-1">
            <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar por nombre, SKU o descripción..."
              className="pl-10 md:pl-12 h-10 md:h-12 bg-slate-50 text-sm md:text-base border-2 border-slate-300 rounded-xl focus:border-sky-300 focus-visible:border-sky-300 focus:ring-0 focus-visible:ring-0 focus:outline-none transition-all"
            />
          </div>

          {/* Botones */}
          <div className="flex items-center gap-2 md:gap-3">
            {hasFilters && (
              <Button
                onClick={() => setShowFilters(!showFilters)}
                className="flex-1 sm:flex-none gap-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border-2 border-sky-200 text-sm"
              >
                <Filter size={16} className="md:hidden" />
                <Filter size={18} className="hidden md:block" />
                {activeFilterCount > 0 ? `${activeFilterCount} Filtros` : 'Filtros'}
              </Button>
            )}

            <Button
              onClick={onClearFilters}
              disabled={activeFilterCount === 0 && !searchQuery}
              className={`flex-1 sm:flex-none gap-2 border text-sm disabled:opacity-100 ${
                activeFilterCount === 0 && !searchQuery
                  ? 'bg-slate-50 text-slate-500 border-slate-300 cursor-not-allowed'
                  : 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200'
              }`}
            >
              <X size={16} className="md:hidden" />
              <X size={18} className="hidden md:block" />
              Limpiar
            </Button>
          </div>
        </div>

        {/* Área de filtros en línea */}
        {showFilters && hasFilters && (
          <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
            {filterItems.map((item) => (
              <FilterDropdown
                key={item.key}
                title={item.title}
                options={item.options}
                selected={item.selected}
                onToggle={item.onToggle}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mensaje cuando no hay filtros */}
      {!hasFilters && (
        <div className="rounded-xl md:rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 md:p-8 text-center">
          <p className="text-sm md:text-base text-slate-600 font-medium">
            Este catálogo no tiene atributos adicionales para filtrar.
          </p>
        </div>
      )}
    </div>
  );
}

// Componente Dropdown para cada filtro (horizontal)
interface FilterDropdownProps {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}

function FilterDropdown({ title, options, selected, onToggle }: FilterDropdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selectedCount = selected.length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative flex-1 sm:flex-1 w-full">
      {/* Botón del filtro */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full h-10 md:h-10 px-3 md:px-4 flex items-center justify-between gap-2 rounded-lg md:rounded-xl border font-medium text-xs sm:text-sm transition-all ${isOpen
          ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200'
          : selectedCount > 0
            ? 'bg-sky-100 text-sky-700 border-sky-400'
              : 'bg-slate-50 text-slate-500 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
        }`}
      >
        <span className="truncate">
          {title}
          {selectedCount > 0 && ` (${selectedCount})`}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-300 sm:hidden ${isOpen ? 'rotate-180' : ''
            }`}
        />
        <ChevronDown
          size={18}
          className={`shrink-0 transition-transform duration-300 hidden sm:block ${isOpen ? 'rotate-180' : ''
            }`}
        />
      </button>

      {/* Dropdown de opciones */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 sm:left-0 sm:right-auto mt-2 sm:w-72 max-w-[90vw] bg-white rounded-lg md:rounded-xl border border-sky-200 shadow-lg p-2 sm:p-3 max-h-60 sm:max-h-96 overflow-y-auto z-999">
          <div className="space-y-1 sm:space-y-1.5">
            {options.map((option) => (
              <label
                key={option}
                className={`flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 rounded-md sm:rounded-lg cursor-pointer transition-all ${selected.includes(option)
                  ? 'bg-sky-100 border border-sky-500'
                  : 'bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-400'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option)}
                  onChange={() => onToggle(option)}
                  className="w-4 h-4 rounded border border-slate-400 text-sky-600 focus:ring-2 focus:ring-sky-200 cursor-pointer shrink-0"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-800">
                  {option}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
