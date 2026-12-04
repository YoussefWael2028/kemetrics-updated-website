import { useTranslation } from "react-i18next";
import { useChartColors } from "../../hooks/useChartColors";
import { useHighFiveUsersCharging } from "./useHighFiveUsersCharging";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import MiniSpinner from "../../ui/miniSpinner/MiniSpinner";
import Empty from "../../ui/Empty";
import Heading from "../../ui/Heading";
import {
  CHART_MARGIN,
  getCategoryAxisProps,
  getValueAxisProps,
} from "../../utils/chartHelpers";

function HighFiveUsersCharging() {
  const chartColors = useChartColors();
  const { i18n, t } = useTranslation();
  const { isLoading, highFiveUsersCharging, error } =
    useHighFiveUsersCharging();

  if (isLoading) return <MiniSpinner />;
  if (error) return <Empty message={t("general.failedToGetData")} />;

  const isRTL = i18n.language === "ar";

  const chartData = highFiveUsersCharging?.map((user) => ({
    name: user.userName,
    totalMoney: user.totalMoney,
    consumption: user.consumption,
    chargingMoney: user.charging?.reduce(
      (sum, charge) => sum + charge.money,
      0,
    ),
  }));

  return (
    <div
      title={t("descriptions.highConsumersChart")}
      className="surface-card w-full min-w-0 overflow-hidden p-[12px]"
    >
      <div className="mb-[10px]">
        <Heading>{t("users.highFiveUsersCharging")}</Heading>
      </div>

      <div className="h-[380px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={CHART_MARGIN}>
            <CartesianGrid stroke={chartColors.grid} />

            <XAxis
              dataKey="name"
              reversed={isRTL}
              axisLine={false}
              tick={{ fontSize: 12, fill: chartColors.axis }}
              {...getCategoryAxisProps(isRTL)}
            />

            <YAxis
              tick={chartColors.axisTick}
              stroke={chartColors.axis}
              {...getValueAxisProps(isRTL)}
            />

            <Tooltip contentStyle={chartColors.tooltipStyle} />
            <Legend
              layout="horizontal"
              align="center"
              verticalAlign="bottom"
              wrapperStyle={{ color: chartColors.text, paddingTop: 8 }}
              payload={[
                {
                  value: t("users.totalMoney"),
                  type: "rect",
                  color: chartColors.series[0],
                },
                {
                  value: t("users.chargingMoney"),
                  type: "rect",
                  color: chartColors.series[1],
                },
                {
                  value: t("users.consumption"),
                  type: "line",
                  color: chartColors.series[2],
                },
              ]}
            />
            <Area
              type="basis"
              dataKey="totalMoney"
              fill="url(#colorGradient)"
              stroke={chartColors.series[0]}
            />
            <Bar
              dataKey="chargingMoney"
              barSize={20}
              fill={chartColors.series[1]}
            />
            <Line
              type="monotone"
              dataKey="consumption"
              stroke={chartColors.series[2]}
            />
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={chartColors.series[0]}
                  stopOpacity={0.8}
                />
                <stop
                  offset="100%"
                  stopColor={chartColors.series[1]}
                  stopOpacity={0.2}
                />
              </linearGradient>
            </defs>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default HighFiveUsersCharging;