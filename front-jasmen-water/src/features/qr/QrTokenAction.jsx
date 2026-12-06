import { MdQrCode2 } from "react-icons/md";
import { useTranslation } from "react-i18next";
import Modal from "../../ui/Modal";
import QrTokenDialog from "./QrTokenDialog";

function QrTokenAction({ user }) {
  const [t] = useTranslation();

  return (
    <Modal>
      <Modal.Open opens="qrToken">
        <button
          type="button"
          className="action-style"
          title={t("qrLogin.admin.action")}
          aria-label={t("qrLogin.admin.action")}
        >
          <MdQrCode2 />
        </button>
      </Modal.Open>

      <Modal.Window name="qrToken">
        <QrTokenDialog user={user} />
      </Modal.Window>
    </Modal>
  );
}

export default QrTokenAction;