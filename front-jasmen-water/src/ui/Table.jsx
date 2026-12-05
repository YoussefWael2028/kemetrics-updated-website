const STICKY_WRAPPER = { lg: "lg:overflow-visible", xl: "xl:overflow-visible" };
const STICKY_HEAD = { lg: "lg:sticky lg:top-0", xl: "xl:sticky xl:top-0" };

const Table = ({ children, stickyFrom }) => {
  return (
    <div
      className={`surface-card overflow-x-auto ${STICKY_WRAPPER[stickyFrom] ?? ""}`}
    >
      <table className="w-full text-start text-sm">{children}</table>
    </div>
  );
};

const Header = ({ children, stickyFrom }) => {
  return (
    <thead
      className={`bg-primary text-xs uppercase text-mutedText ${STICKY_HEAD[stickyFrom] ? `${STICKY_HEAD[stickyFrom]} z-10 shadow-card` : ""}`}
    >
      <tr>{children}</tr>
    </thead>
  );
};

const Body = ({ data, render }) => {
  return <tbody>{data?.map(render)}</tbody>;
};

const Row = ({ children }) => {
  return (
    <tr className="border-b border-line transition-colors last:border-b-0 hover:bg-primary">
      {children}
    </tr>
  );
};

const Cell = ({ children, isHeader = false, compact = false }) => {
  const Tag = isHeader ? "th" : "td";
  return (
    <Tag
      scope={isHeader ? "col" : undefined}
      className={`text-start font-semibold ${compact ? "px-3 py-3 first:ps-3 lg:px-6 lg:py-4 lg:first:ps-6" : "px-6 py-4 first:ps-6"}`}
    >
      {children}
    </Tag>
  );
};

Table.Header = Header;
Table.Body = Body;
Table.Row = Row;
Table.Cell = Cell;

export default Table;