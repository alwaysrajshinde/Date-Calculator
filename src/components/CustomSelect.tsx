import React, { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon, CheckIcon } from './Icons';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  icon?: React.FC<{ size?: number }>;
}

interface CustomSelectProps<T extends string = string> {
  id?: string;
  ariaLabel?: string;
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  compact?: boolean;
  fullWidth?: boolean;
}

export function CustomSelect<T extends string = string>({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  compact = false,
  fullWidth = true,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value))
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value) ?? options[0];
  const SelectedIcon = selectedOption?.icon;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const handleToggle = () => {
    if (!open) {
      setHighlightedIndex(Math.max(0, options.findIndex((o) => o.value === value)));
    }
    setOpen((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) {
        handleToggle();
      } else if (options[highlightedIndex]) {
        onChange(options[highlightedIndex].value);
        setOpen(false);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setHighlightedIndex((i) => (i + 1) % options.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setHighlightedIndex((i) => (i - 1 + options.length) % options.length);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`cselect ${fullWidth ? 'cselect-full' : ''} ${compact ? 'cselect-compact' : ''}`}
    >
      <button
        id={id}
        type="button"
        className={`cselect-trigger ${open ? 'open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
      >
        <span className="cselect-value">
          {SelectedIcon && (
            <span className="cselect-icon">
              <SelectedIcon size={16} />
            </span>
          )}
          <span className="cselect-label">{selectedOption?.label}</span>
        </span>
        <span className={`cselect-chevron ${open ? 'rotated' : ''}`}>
          <ChevronDownIcon size={16} />
        </span>
      </button>

      {open && (
        <ul
          className="cselect-menu"
          role="listbox"
          aria-labelledby={id}
        >
          {options.map((opt, idx) => {
            const Icon = opt.icon;
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  className={`cselect-option ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span className="cselect-option-main">
                    {Icon && (
                      <span className="cselect-icon">
                        <Icon size={16} />
                      </span>
                    )}
                    <span className="cselect-option-text">
                      <span className="cselect-option-title">{opt.label}</span>
                      {opt.description && (
                        <span className="cselect-option-desc">{opt.description}</span>
                      )}
                    </span>
                  </span>
                  {isSelected && (
                    <span className="cselect-check">
                      <CheckIcon size={15} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
