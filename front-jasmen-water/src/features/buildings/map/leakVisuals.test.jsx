import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MapHero from "./MapHero";
import StatusBadge from "./StatusBadge";
import StatusLegend from "./StatusLegend";

const BLINK_CLASS = "animate-leak-blink";

function renderHero(totals) {
  return renderToStaticMarkup(
    <MapHero
      totals={totals}
      totalUnits={20}
      buildingCount={3}
      activeFilter={null}
      onFilter={() => {}}
    />,
  );
}

describe("leak visuals", () => {
  it("does not blink the hero when there are no leaks", () => {
    const markup = renderHero({ leak: 0, inactive: 4, low: 6, ok: 10 });
    expect(markup).not.toContain(BLINK_CLASS);
  });

  it("blinks the hero when at least one unit leaks", () => {
    const markup = renderHero({ leak: 1, inactive: 4, low: 5, ok: 10 });
    expect(markup).toContain(BLINK_CLASS);
  });

  it("keeps the legend static", () => {
    expect(renderToStaticMarkup(<StatusLegend />)).not.toContain(BLINK_CLASS);
  });

  it("blinks a leak badge only when it is active", () => {
    expect(renderToStaticMarkup(<StatusBadge status="leak" />)).toContain(
      BLINK_CLASS,
    );
    expect(
      renderToStaticMarkup(<StatusBadge status="leak" count={0} />),
    ).not.toContain(BLINK_CLASS);
  });
});