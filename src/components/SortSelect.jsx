import React, { useEffect, useMemo, useRef, useState } from "react";

function useOnClickOutside(ref, handler) {
  useEffect(() => {
    function listener(event) {
      if (!ref.current || ref.current.contains(event.target)) return;
      handler(event);
    }
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener, { passive: true });
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

const OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "largest", label: "Largest Magnitude First" },
  { value: "smallest", label: "Smallest Magnitude First" },
];

export default function SortSelect({ value, onChange, id = "sort" }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);

  const selectedIndex = useMemo(
    () =>
      Math.max(
        0,
        OPTIONS.findIndex((o) => o.value === value)
      ),
    [value]
  );

  useEffect(() => {
    if (open) setActiveIndex(selectedIndex);
  }, [open, selectedIndex]);

  useOnClickOutside(wrapperRef, () => setOpen(false));

  function commitSelection(index) {
    const opt = OPTIONS[index];
    if (!opt) return;
    onChange?.(opt.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (!open) {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === " " ||
        e.key === "Enter"
      ) {
        e.preventDefault();
        setOpen(true);
        setActiveIndex(selectedIndex);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % OPTIONS.length);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + OPTIONS.length) % OPTIONS.length);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(OPTIONS.length - 1);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      commitSelection(activeIndex);
    }
  }

  useEffect(() => {
    if (open) {
      const el = listRef.current?.querySelector('[role="option"].is-active');
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);

  return (
    <div className="select custom-select" ref={wrapperRef}>
      <button
        id={id}
        ref={buttonRef}
        type="button"
        className={`select-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
      >
        <span>{OPTIONS[selectedIndex]?.label}</span>
        <svg
          className="chevron"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"
          />
        </svg>
      </button>

      {open && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          aria-labelledby={id}
          tabIndex={-1}
          ref={listRef}
          className="select-menu"
          onKeyDown={handleKeyDown}
        >
          {OPTIONS.map((opt, i) => {
            const isSelected = opt.value === value;
            const isActive = i === activeIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`select-option ${isSelected ? "is-selected" : ""} ${
                  isActive ? "is-active" : ""
                }`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => commitSelection(i)}
              >
                <span className="label">{opt.label}</span>
                {isSelected && (
                  <svg
                    className="check"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
                    />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
