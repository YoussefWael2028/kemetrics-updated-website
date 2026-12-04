import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  Brush,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useAllUsers } from "./useAllUsers";
import { useTranslation } from "react-i18next";
import { useChartColors } from "../../hooks/useChartColors";
import { useChartWindow } from "../../hooks/useChartWindow";
import {
  CHART_MARGIN,
  getCategoryAxisProps,
  getValueAxisProps,
  shortenLabel,
} from "../../utils/chartHelpers";
import Spinner from "../../ui/spinner/Spinner";
import Empty from "../../ui/Empty";

function StatisticTooltip({ active, payload, label, colors }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="max-w-[240px] rounded-lg px-3 py-2 text-sm shadow-card"
      style={colors.tooltipStyle}
    >
      <p className="mb-1 break-words font-bold">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} className="flex items-center gap-2">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: item.stroke }}
          />
          <span className="min-w-0 break-words">{item.name}:</span>
          <span className="font-bold tabular-nums">{item.value}</span>
        </p>
      ))}
    </div>
  );
}

function UsersStatisticChart() {
  const chartColors = useChartColors();
  const { i18n, t } = useTranslation();
  const { isLoading, users, error } = useAllUsers();
  const isRTL = i18n.language === "ar";
  const [hidden, setHidden] = useState({});

  const chartData = useMemo(() => {
    const rows = (users ?? []).map((user) => ({
      userName: user.userName,
      totalCharging: (user.charging ?? []).reduce(
        (acc, charge) => acc + (Number(charge.money) || 0),
        0,
      ),
      consumption: Number(user.consumption) || 0,
    }));
    return isRTL ? rows.reverse() : rows;
  }, [users, isRTL]);

  const { containerRef, range, apply, reset, isZoomed, handlers } =
    useChartWindow(chartData.length);

  const visiblePoints = range.end - range.start + 1;
  const labelInterval = Math.max(Math.ceil(visiblePoints / 10) - 1, 0);

  if (isLoading) return <Spinner height="h-[calc(100vh-160px)]" />;
  if (error) return <Empty message={t("general.failedToGetData")} />;
  if (!users?.length) return <Empty message={t("users.noUsers")} />;

  const toggleSeries = (entry) => {
    const key = entry.dataKey;
    setHidden((current) => ({ ...current, [key]: !current[key] }));
  };

  return (
    <div
      title={t("descriptions.usersStatistic")}
      className="surface-card w-full min-w-0 overflow-hidden p-[12px]"
    >
      <div className="mb-[10px] flex flex-wrap items-center justify-between gap-[10px]">
        <p className="min-w-0 text-sm text-mutedText">{t("users.zoomHint")}</p>
        <button
          type="button"
          onClick={reset}
          disabled={!isZoomed}
          className="rounded-lg border border-line px-3 py-1 text-sm font-semibold text-textColor transition-opacity hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("users.resetView")}
        </button>
      </div>

      <div
        ref={containerRef}
        {...handlers}
        dir="ltr"
        className="h-[480px] w-full min-w-0 touch-pan-y select-none"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={CHART_MARGIN}>
            <defs>
              <linearGradient id="colorCharging" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={chartColors.series[0]}
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor={chartColors.series[0]}
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient id="colorConsumption" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={chartColors.series[2]}
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor={chartColors.series[2]}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="userName"
              tick={{ fontSize: 12, fill: chartColors.axis }}
              axisLine={false}
              {...getCategoryAxisProps(isRTL)}
              orientation="bottom"
              interval={labelInterval}
            />
            <YAxis
              tick={chartColors.axisTick}
              stroke={chartColors.axis}
              {...getValueAxisProps(isRTL)}
              orientation={isRTL ? "right" : "left"}
            />
            <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
            <Tooltip
              content={<StatisticTooltip colors={chartColors} />}
              cursor={{
                stroke: chartColors.axis,
                strokeDasharray: "4 4",
                strokeWidth: 1,
              }}
            />
            <Legend
              verticalAlign="top"
              height={32}
              onClick={toggleSeries}
              formatter={(value, entry) => (
                <span
                  className="cursor-pointer"
                  style={{
                    color: chartColors.text,
                    opacity: hidden[entry.dataKey] ? 0.45 : 1,
                  }}
                >
                  {value}
                </span>
              )}
            />
            <Area
              type="monotone"
              dataKey="totalCharging"
              name={t("users.chargingMoney")}
              stroke={chartColors.series[0]}
              fillOpacity={1}
              fill="url(#colorCharging)"
              hide={Boolean(hidden.totalCharging)}
              animationDuration={500}
            />
            <Area
              type="monotone"
              dataKey="consumption"
              name={t("users.consumption")}
              stroke={chartColors.series[2]}
              fillOpacity={1}
              fill="url(#colorConsumption)"
              hide={Boolean(hidden.consumption)}
              animationDuration={500}
            />
            <Brush
              dataKey="userName"
              height={32}
              travellerWidth={10}
              startIndex={range.start}
              endIndex={range.end}
              onChange={({ startIndex, endIndex }) =>
                apply(startIndex, endIndex)
              }
              stroke={chartColors.axis}
              fill={chartColors.surface}
              tickFormatter={(value) => shortenLabel(value, 8)}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default UsersStatisticChart;