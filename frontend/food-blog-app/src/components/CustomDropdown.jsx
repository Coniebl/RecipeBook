import React, { useState, useRef, useEffect } from 'react';
import { FaChevronDown, FaCheck } from 'react-icons/fa';

export default function CustomDropdown({
  label = '',
  icon: Icon = null,
  options = [],
  value = '',
  onChange,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  const handleSelect = (val) => {
    if (onChange) onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={`stylish-dropdown-container ${className}`} ref={dropdownRef}>
      <button
        type="button"
        className={`stylish-dropdown-trigger ${isOpen ? 'active-open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {Icon && (
          <span className="dropdown-trigger-icon">
            <Icon />
          </span>
        )}
        <div className="dropdown-trigger-text">
          {label && <span className="dropdown-trigger-label">{label}:</span>}
          <span className="dropdown-trigger-value">
            {selectedOption?.icon && <span className="opt-emoji">{selectedOption.icon}</span>}
            {selectedOption?.label || value}
          </span>
        </div>
        <span className={`dropdown-chevron ${isOpen ? 'rotated' : ''}`}>
          <FaChevronDown />
        </span>
      </button>

      {isOpen && (
        <div className="stylish-dropdown-menu" role="listbox">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                className={`stylish-dropdown-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(opt.value)}
                role="option"
                aria-selected={isSelected}
              >
                <div className="item-label-group">
                  {opt.icon && <span className="item-icon">{opt.icon}</span>}
                  <span className="item-label">{opt.label}</span>
                </div>
                {isSelected && (
                  <span className="item-check">
                    <FaCheck size={11} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
