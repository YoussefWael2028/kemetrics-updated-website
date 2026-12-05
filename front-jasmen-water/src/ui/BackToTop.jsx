import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaArrowUp } from "react-icons/fa";

const SHOW_AFTER_PX = 600;

function BackToTop() {
  const [t] = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const scroller = document.querySelector("main");
    if (!scroller) return undefined;
    const update = () => setVisible(scroller.scrollTop > SHOW_AFTER_PX);
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document
      .querySelector("main")
      ?.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t("general.backToTop")}
      className="fixed bottom-[84px] end-[16px] z-30 flex h-[44px] w-[44px] items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow transition-opacity hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandText"
    >
      <FaArrowUp aria-hidden="true" />
    </button>
  );
}

export default BackToTop;