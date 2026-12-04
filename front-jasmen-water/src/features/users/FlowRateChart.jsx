import { useTranslation } from "react-i18next";
import { useChartColors } from "../../hooks/useChartColors";
import { PieChart, Pie, Cell } from "recharts";
import { useElementWidth } from "../../hooks/useElementWidth";

const RADIAN = Math.PI / 180;
const MAX_FLOW_RATE = 1024;

const data = [
  { name: "C", value: 25, seriesIndex: 1 },
  { name: "B", value: 45, seriesIndex: 2 },
  { name: "A", value: 80, seriesIndex: 3 },
];

const MAX_GAUGE_WIDTH = 320;
const GAUGE_PADDING = 12;

const needle = (value, maxValue, cx, cy, iR, oR, color) => {
  const total = maxValue || MAX_FLOW_RATE;
  const ang = 180.0 * (1 - value / total);
  const length = (iR + 2 * oR) / 3;
  const sin = Math.sin(-RADIAN * ang);
  const cos = Math.cos(-RADIAN * ang);
  const r = 5;
  const x0 = cx + 5;
  const y0 = cy + 5;
  const xba = x0 + r * sin;
  const yba = y0 - r * cos;
  const xbb = x0 - r * sin;
  const ybb = y0 + r * cos;
  const xp = x0 + length * cos;
  const yp = y0 + length * sin;

  return [
    <circle key="circle" cx={x0} cy={y0} r={r} fill={color} stroke="none" />,
    <path
      key="path"
      d={`M${xba} ${yba}L${xbb} ${ybb} L${xp} ${yp} L${xba} ${yba}`}
      stroke="none"
      fill={color}
    />,
  ];
};

function FlowRateChart({ flowRate = 0 }) {
  const [t] = useTranslation();
  const chartColors = useChartColors();
  const [containerRef, containerWidth] = useElementWidth();
  const gaugeWidth = Math.min(
    containerWidth || MAX_GAUGE_WIDTH,
    MAX_GAUGE_WIDTH,
  );
  const oR = Math.max((gaugeWidth - GAUGE_PADDING * 2) / 2, 40);
  const iR = oR / 2;
  const cx = gaugeWidth / 2;
  const cy = oR + GAUGE_PADDING;
  const gaugeHeight = cy + GAUGE_PADDING + 12;

  const normalizedFlowRate = Math.min(
    Math.max(Number(flowRate) || 0, 0),
    MAX_FLOW_RATE,
  );

  return (
    <div
      title={t("users.flowRate")}
      className="surface-card w-full min-w-0 overflow-hidden p-[12px]"
    >
      <h2 className="mb-[10px] text-lg font-extrabold">
        {t("users.flowRate")}
      </h2>
      <div
        ref={containerRef}
        className="flex w-full items-center justify-center"
      >
        <PieChart width={gaugeWidth} height={gaugeHeight}>
          <Pie
            dataKey="value"
            startAngle={180}
            endAngle={0}
            data={data}
            cx={cx}
            cy={cy}
            innerRadius={iR}
            outerRadius={oR}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={chartColors.series[entry.seriesIndex]}
              />
            ))}
          </Pie>
          {needle(
            normalizedFlowRate,
            MAX_FLOW_RATE,
            cx,
            cy,
            iR,
            oR,
            chartColors.text,
          )}
        </PieChart>
      </div>
    </div>
  );
}

export default FlowRateChart;