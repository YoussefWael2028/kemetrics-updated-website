import { useTranslation } from "react-i18next";
import { useChartColors } from "../../../hooks/useChartColors";

import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  CHART_MARGIN,
  getCategoryAxisProps,
  getValueAxisProps,
} from "../../../utils/chartHelpers";

function Charges({ charges = [] }) {
  const { i18n, t } = useTranslation();
  const chartColors = useChartColors();
  const isRTL = i18n.language === "ar";

  const chartData = (charges ?? []).map((item) => ({
    name: new Date(item.createdAt).toLocaleDateString(
      isRTL ? "ar-EG" : "en-US",
    ),
    money: item.money,
  }));

  return (
    <div className="surface-card w-full min-w-0 overflow-hidden p-[12px] lg:w-[50%]">
      <div className="mb-[10px] flex items-center justify-between">
        <h2 className="text-lg font-extrabold">{t("users.UserCharges")}</h2>
      </div>

      <div className="h-[340px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={CHART_MARGIN}>
            <CartesianGrid stroke={chartColors.grid} />
            <XAxis
              dataKey="name"
              reversed={isRTL}
              tick={chartColors.axisTick}
              stroke={chartColors.axis}
              {...getCategoryAxisProps(isRTL)}
            />
            <YAxis
              tick={chartColors.axisTick}
              stroke={chartColors.axis}
              {...getValueAxisProps(isRTL)}
            />
            <Tooltip contentStyle={chartColors.tooltipStyle} />
            <Bar dataKey="money" barSize={20} fill={chartColors.series[0]} />
            <Line
              type="monotone"
              dataKey="money"
              stroke={chartColors.series[2]}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Charges;