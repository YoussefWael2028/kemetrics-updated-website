import { useTranslation } from "react-i18next";

import Table from "../../ui/Table";
import BuildingRow from "./BuildingRow";

function BuildingsTable({ buildings }) {
  const [t] = useTranslation();

  return (
    <Table stickyFrom="xl">
      <Table.Header stickyFrom="xl">
        <Table.Cell isHeader>{t("buildings.buildingLogo")}</Table.Cell>
        <Table.Cell isHeader>{t("buildings.buildingName")}</Table.Cell>
        <Table.Cell isHeader>{t("buildings.buildingAddress")}</Table.Cell>
        <Table.Cell isHeader>{t("buildings.buildingCode")}</Table.Cell>
        <Table.Cell isHeader>{t("buildings.userCount")}</Table.Cell>
        <Table.Cell isHeader>{t("buildings.buildingDescription")}</Table.Cell>
        <Table.Cell isHeader>{t("general.actions")}</Table.Cell>
      </Table.Header>
      <Table.Body
        data={buildings}
        render={(building) => (
          <BuildingRow building={building} key={building?._id} />
        )}
      />
    </Table>
  );
}

export default BuildingsTable;