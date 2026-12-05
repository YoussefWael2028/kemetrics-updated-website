import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { shortenLabel } from "../../utils/chartHelpers";

function ClientChips({ names, start, end, onSelect, reducedMotion }) {
  const [t] = useTranslation();
  const stripRef = useRef(null);

  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.children[start];
    if (!strip || !chip) return;
    const chipStart = chip.offsetLeft - strip.offsetLeft;
    const chipEnd = chipStart + chip.offsetWidth;
    const visibleStart = strip.scrollLeft;
    const visibleEnd = visibleStart + strip.clientWidth;
    if (chipStart >= visibleStart && chipEnd <= visibleEnd) return;
    strip.scrollTo({
      left: chipStart - 12,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [start, reducedMotion]);

  return (
    <div
      ref={stripRef}
      role="group"
      aria-label={t("users.glide.clients")}
      className="flex gap-[8px] overflow-x-auto pb-[6px]"
    >
      {names.map((name, index) => {
        const active = index >= start && index < end;
        return (
          <button
            key={`${name}-${index}`}
            type="button"
            title={name}
            aria-pressed={active}
            onClick={() => onSelect(index)}
            className={`min-h-[44px] shrink-0 rounded-full border px-[14px] text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandText ${
              active
                ? "border-colorBrand bg-colorBrand/15 text-textColor"
                : "border-line bg-primary text-mutedText hover:bg-secondary"
            }`}
          >
            {shortenLabel(name, 12)}
          </button>
        );
      })}
    </div>
  );
}

export default ClientChips;