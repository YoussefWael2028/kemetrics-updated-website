import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { loginWithQrToken } from "../../services/apiQr";
import { parseQrPayload } from "../../utils/qrPayload";
import { useFinishLogin } from "../authentication/useFinishLogin";
import QrScanner from "./QrScanner";
import Button from "../../ui/Button";
import Heading from "../../ui/Heading";

function TokenLoginPanel() {
  const [t] = useTranslation();
  const finishLogin = useFinishLogin();
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState("");

  const { mutate: signIn, isPending } = useMutation({
    mutationFn: loginWithQrToken,
    onSuccess: (response) => {
      toast.success(t("login.successLogin"));
      finishLogin(response);
    },
    onError: (error) => {
      const status = error?.response?.status;
      if (status === 429) setProblem(t("qrLogin.token.tooMany"));
      else if (status === 401) setProblem(t("qrLogin.token.invalid"));
      else setProblem(t("qrLogin.token.failed"));
    },
  });

  function handleValue(raw) {
    const parsed = parseQrPayload(raw);
    if (parsed.kind === "token") {
      setProblem("");
      signIn(parsed.value);
    } else if (parsed.kind === "session") {
      setProblem(t("qrLogin.token.wrongKind"));
    } else {
      setProblem(t("qrLogin.token.unrecognised"));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleValue(pasted);
  }

  return (
    <section
      aria-labelledby="qr-token-title"
      className="surface-card flex w-full animate-rise-in flex-col gap-[16px] p-[24px] motion-reduce:animate-none sm:p-[28px]"
    >
      <div className="flex flex-col items-center gap-[6px] text-center">
        <Heading className="!text-xl">
          <span id="qr-token-title">{t("qrLogin.token.title")}</span>
        </Heading>
        <p className="text-sm text-mutedText">{t("qrLogin.token.subtitle")}</p>
      </div>

      <QrScanner onDetected={handleValue} />

      <div className="flex items-center gap-[10px] text-xs font-semibold uppercase text-mutedText">
        <span className="h-px flex-1 bg-line" />
        {t("qrLogin.token.or")}
        <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-[10px]">
        <label
          htmlFor="qr-token-input"
          className="px-[4px] text-sm font-semibold"
        >
          {t("qrLogin.token.pasteLabel")}
        </label>
        <input
          id="qr-token-input"
          type="text"
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          disabled={isPending}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          dir="ltr"
          className="form-input min-h-[44px]"
          placeholder={t("qrLogin.token.pastePlaceholder")}
        />
        <Button
          type="submit"
          disabled={isPending || !pasted.trim()}
          size="action"
        >
          {isPending ? t("general.loading") : t("qrLogin.token.signIn")}
        </Button>
      </form>

      {problem && (
        <p
          role="alert"
          className="text-center text-sm font-semibold text-red-600 dark:text-red-400"
        >
          {problem}
        </p>
      )}
    </section>
  );
}

export default TokenLoginPanel;