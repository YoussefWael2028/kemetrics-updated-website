import Table from "../../ui/Table";
import UserActions from "./UserActions";
import UserStatusPill from "./UserStatusPill";

function UserRow({ user }) {
  return (
    <Table.Row key={user?._id}>
      <Table.Cell compact>{user?.userName?.split(" ")?.[0]}</Table.Cell>
      <Table.Cell compact>{user?.mobile}</Table.Cell>
      <Table.Cell compact>
        <span className="break-all" dir="ltr">
          {user?.email}
        </span>
      </Table.Cell>
      <Table.Cell compact>{user?.roomNumber}</Table.Cell>
      <Table.Cell compact>
        <UserStatusPill status={user?.status} />
      </Table.Cell>
      <Table.Cell compact>
        <UserActions user={user} wrap={false} />
      </Table.Cell>
    </Table.Row>
  );
}

export default UserRow;