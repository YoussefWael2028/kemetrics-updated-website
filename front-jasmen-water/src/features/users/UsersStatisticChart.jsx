import { useCallback, useMemo, useState } from "react";
import {
  AreaChart,
  Area,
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
import { useChartGlide } from "../../hooks/useChartGlide";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useElementWidth } from "../../hooks/useElementWidth";
import ClientChips from "./ClientChips";
import { FaPause, FaPlay } from "react-icons/fa";
import {
  CHART_MARGIN,
  getCategoryAxisProps,
  getValueAxisProps,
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

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [observeWidth, chartWidth] = useElementWidth();
  const glide = useChartGlide({
    length: chartData.length,
    reducedMotion,
  });

  const { chartRef } = glide;
  const attachChart = useCallback(
    (node) => {
      chartRef.current = node;
      observeWidth(node);
    },
    [chartRef, observeWidth],
  );

  const visibleData = glide.isWindowed
    ? chartData.slice(glide.start, glide.end)
    : chartData;
  const maxLabels = Math.max(Math.floor((chartWidth || 320) / 44), 1);
  const labelInterval = Math.max(
    Math.ceil(visibleData.length / maxLabels) - 1,
    0,
  );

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
      <div className="flex flex-col gap-[10px]" {...glide.interactionHandlers}>
        <div className="flex flex-wrap items-center gap-[10px]">
          <button
            type="button"
            onClick={glide.togglePlaying}
            disabled={reducedMotion || !glide.isWindowed}
            aria-label={
              glide.playing ? t("users.glide.pause") : t("users.glide.play")
            }
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-line bg-primary text-textColor hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {glide.playing ? (
              <FaPause aria-hidden="true" />
            ) : (
              <FaPlay aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={glide.toggleShowAll}
            aria-pressed={glide.showAll}
            className={`min-h-[44px] rounded-full border px-[16px] text-sm font-semibold ${
              glide.showAll
                ? "border-transparent bg-brand-gradient text-white"
                : "border-line bg-primary text-textColor hover:bg-secondary"
            }`}
          >
            {glide.showAll
              ? t("users.glide.showWindow")
              : t("users.glide.showAll")}
          </button>
        </div>

        <div
          ref={attachChart}
          {...glide.dragHandlers}
          tabIndex={0}
          role="group"
          aria-label={t("users.statistic")}
          dir="ltr"
          className="h-[440px] w-full min-w-0 touch-pan-y select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-brandText"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={visibleData} margin={CHART_MARGIN}>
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
                <linearGradient
                  id="colorConsumption"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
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
                animationDuration={650}
                animationEasing="ease-in-out"
                isAnimationActive={!reducedMotion}
              />
              <Area
                type="monotone"
                dataKey="consumption"
                name={t("users.consumption")}
                stroke={chartColors.series[2]}
                fillOpacity={1}
                fill="url(#colorConsumption)"
                hide={Boolean(hidden.consumption)}
                animationDuration={650}
                animationEasing="ease-in-out"
                isAnimationActive={!reducedMotion}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {glide.isWindowed && (
          <ClientChips
            names={chartData.map((row) => row.userName)}
            start={glide.start}
            end={glide.end}
            onSelect={glide.goTo}
            reducedMotion={reducedMotion}
          />
        )}
      </div>
    </div>
  );
}

export default UsersStatisticChart;