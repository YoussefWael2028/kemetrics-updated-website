function SegmentedToggle({
  options,
  value,
  onChange,
  label,
  className = "",
  hideIconsOnNarrow = false,
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`grid h-[44px] w-full auto-cols-fr grid-flow-col rounded-xl border border-line bg-primary p-[3px] ${className}`}
    >
      {options.map(({ value: optionValue, label: optionLabel, icon: Icon }) => {
        const active = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(optionValue)}
            className={`inline-flex min-w-0 items-center justify-center gap-[8px] rounded-lg px-[6px] text-sm font-bold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandText sm:px-[16px] ${
              active
                ? "bg-brand-gradient text-white shadow-glow"
                : "text-textColor hover:bg-secondary"
            }`}
          >
            <Icon
              aria-hidden="true"
              className={`h-[16px] w-[16px] shrink-0 ${hideIconsOnNarrow ? "max-[399px]:hidden" : ""}`}
            />
            <span className="truncate">{optionLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedToggle;