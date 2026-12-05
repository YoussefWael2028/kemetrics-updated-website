import { useTranslation } from "react-i18next";

function ListCountChip({ count }) {
  const [t] = useTranslation();

  return (
    <span className="inline-flex min-h-[28px] items-center rounded-full border border-line bg-primary px-[12px] text-sm font-semibold tabular-nums text-textColor">
      {t("general.resultCount", { count })}
    </span>
  );
}

export default ListCountChip;