import { useTranslation } from "react-i18next";
import { FaPlus, FaTable, FaTh } from "react-icons/fa";
import { useState } from "react";

import BuildingsTable from "../features/buildings/BuildingsTable";
import BuildingCard from "../features/buildings/BuildingCard";
import Heading from "../ui/Heading";
import Row from "../ui/Row";
import AddEditBuilding from "../features/buildings/AddEditBuilding";
import Button from "../ui/Button";
import SegmentedToggle from "../ui/SegmentedToggle";
import { useBuildings } from "../features/buildings/useBuildings";
import Spinner from "../ui/spinner/Spinner";
import Empty from "../ui/Empty";
import InfiniteList from "../ui/InfiniteList";
import ListCountChip from "../ui/ListCountChip";
import { useChunkedList } from "../hooks/useChunkedList";
import { useScrollRestoration } from "../hooks/useScrollRestoration";

function Buildings() {
  const [t] = useTranslation();
  const [viewMode, setViewMode] = useState("table");

  const { isLoading, buildings, error } = useBuildings();
  const { visible, total, hasNextPage, fetchNextPage } = useChunkedList(
    buildings,
    { chunkSize: 12, resetKey: viewMode },
  );
  useScrollRestoration("buildings-list", !isLoading);

  if (isLoading) return <Spinner height="h-[calc(100vh-160px)]" />;
  if (error) return <Empty message={t("general.failedToGetData")} />;

  return (
    <div className="flex flex-col gap-[20px]">
      <div className="surface-card p-[10px]">
        <Row>
          <Heading>{t("buildings.buildings")}</Heading>
          <div className="flex w-full flex-col gap-[10px] sm:w-[300px] xl:w-auto xl:flex-row xl:items-center">
            <SegmentedToggle
              label={t("buildings.viewMode")}
              value={viewMode}
              onChange={setViewMode}
              className="xl:w-[300px]"
              options={[
                {
                  value: "table",
                  label: t("buildings.tableView"),
                  icon: FaTable,
                },
                { value: "card", label: t("buildings.cardView"), icon: FaTh },
              ]}
            />

            <AddEditBuilding>
              <div className="w-full xl:w-[300px]">
                <Button size="action">
                  <FaPlus />
                  {t("buildings.createBuilding")}
                </Button>
              </div>
            </AddEditBuilding>
          </div>
        </Row>
      </div>

      {!buildings?.length ? (
        <Empty message={t("buildings.noBuildings")} />
      ) : (
        <InfiniteList
          label={t("buildings.buildings")}
          loadedCount={visible.length}
          hasNextPage={hasNextPage}
          fetchNextPage={fetchNextPage}
        >
          <div className="flex justify-end">
            <ListCountChip count={total} />
          </div>
          {viewMode === "table" ? (
            <BuildingsTable buildings={visible} />
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((building) => (
                <BuildingCard key={building._id} building={building} />
              ))}
            </div>
          )}
        </InfiniteList>
      )}
    </div>
  );
}

export default Buildings;