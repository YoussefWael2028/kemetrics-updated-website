import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaSearch } from "react-icons/fa";

import { useInfiniteUsers } from "./useInfiniteUsers";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useScrollRestoration } from "../../hooks/useScrollRestoration";

import Spinner from "../../ui/spinner/Spinner";
import Table from "../../ui/Table";
import Empty from "../../ui/Empty";
import InfiniteList from "../../ui/InfiniteList";
import ListCountChip from "../../ui/ListCountChip";
import UserRow from "./UserRow";
import UserCard from "./UserCard";

const STATUS_FILTERS = ["all", "open", "closed"];

function UsersTable() {
  const [t] = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isWide = useMediaQuery("(min-width: 1024px)");

  const status = STATUS_FILTERS.includes(searchParams.get("status"))
    ? searchParams.get("status")
    : "all";
  const urlSearch = searchParams.get("q") ?? "";
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(searchInput);

  useEffect(() => {
    if (debouncedSearch === urlSearch) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch) next.set("q", debouncedSearch);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlSearch, searchParams, setSearchParams]);

  const {
    isLoading,
    error,
    users,
    totalCount,
    isFiltering,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteUsers({ search: urlSearch, status });

  useScrollRestoration("users-list", !isLoading);

  function selectStatus(nextStatus) {
    const next = new URLSearchParams(searchParams);
    if (nextStatus === "all") next.delete("status");
    else next.set("status", nextStatus);
    setSearchParams(next, { replace: true });
  }

  if (isLoading) return <Spinner height="h-[calc(100vh-160px)]" />;
  if (error) return <Empty message={t("general.failedToGetData")} />;
  if (!users.length && !isFiltering && !hasNextPage)
    return <Empty message={t("users.noUsers")} />;

  const shownCount = isFiltering ? users.length : totalCount;

  return (
    <div className="flex flex-col gap-[14px]">
      <div className="surface-card flex flex-col gap-[12px] p-[12px]">
        <div className="relative">
          <FaSearch
            aria-hidden="true"
            className="pointer-events-none absolute start-[12px] top-1/2 -translate-y-1/2 text-mutedText"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("users.searchPlaceholder")}
            aria-label={t("users.searchPlaceholder")}
            className="form-input min-h-[44px] ps-[38px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-[10px]">
          <div
            role="group"
            aria-label={t("users.status")}
            className="flex flex-wrap gap-[8px]"
          >
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={status === filter}
                onClick={() => selectStatus(filter)}
                className={`min-h-[44px] rounded-full border px-[16px] text-sm font-semibold transition-colors ${
                  status === filter
                    ? "border-transparent bg-brand-gradient text-white"
                    : "border-line bg-primary text-textColor hover:bg-secondary"
                }`}
              >
                {t(`users.filter.${filter}`)}
              </button>
            ))}
          </div>
          <ListCountChip count={shownCount} />
        </div>
      </div>

      <InfiniteList
        label={t("users.users")}
        loadedCount={users.length}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        isError={isFetchNextPageError}
        fetchNextPage={fetchNextPage}
        hideFooterWhenEmpty
      >
        {!users.length ? (
          !hasNextPage && <Empty message={t("users.noMatches")} />
        ) : isWide ? (
          <Table stickyFrom="lg">
            <Table.Header stickyFrom="lg">
              <Table.Cell isHeader compact>
                {t("general.name")}
              </Table.Cell>
              <Table.Cell isHeader compact>
                {t("users.mobile")}
              </Table.Cell>
              <Table.Cell isHeader compact>
                {t("general.email")}
              </Table.Cell>
              <Table.Cell isHeader compact>
                {t("users.roomNumber")}
              </Table.Cell>
              <Table.Cell isHeader compact>
                {t("users.status")}
              </Table.Cell>
              <Table.Cell isHeader compact>
                {t("general.actions")}
              </Table.Cell>
            </Table.Header>
            <Table.Body
              data={users}
              render={(user) => <UserRow user={user} key={user?._id} />}
            />
          </Table>
        ) : (
          <div className="flex flex-col gap-[12px]">
            {users.map((user) => (
              <UserCard user={user} key={user?._id} />
            ))}
          </div>
        )}
      </InfiniteList>
    </div>
  );
}

export default UsersTable;