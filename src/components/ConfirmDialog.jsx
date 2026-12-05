import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import Icon from "./Icon";

// A good looking "Are you sure?" pop-up (instead of the plain browser one).
// Use it in a page:
//   const confirm = useConfirm();
//   const ok = await confirm({
//     title: "Delete job?",
//     message: "This cannot be undone.",
//     confirmText: "Delete",
//   });
//   if (!ok) return;
const ConfirmContext = createContext(async () => true);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolveRef = useRef(null);
  const modalRef = useRef(null);
  const cancelRef = useRef(null);

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      setDialog(options);
    });
  }, []);

  const close = useCallback((result) => {
    if (resolveRef.current) resolveRef.current(result);
    resolveRef.current = null;
    setDialog(null);
  }, []);

  // While the pop-up is open: Esc closes it, Tab stays inside it,
  // the page behind does not scroll, and focus starts on the safe button.
  useEffect(() => {
    if (!dialog) return;

    function onKeyDown(e) {
      if (e.key === "Escape") {
        close(false);
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const buttons = modalRef.current.querySelectorAll("button");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    if (cancelRef.current) cancelRef.current.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dialog, close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {dialog && (
        <div className="modal-backdrop" onClick={() => close(false)}>
          <div
            className="modal"
            ref={modalRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-text"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-icon">
              <Icon name="trash" />
            </div>

            <h3 id="confirm-title">{dialog.title}</h3>
            <p id="confirm-text">{dialog.message}</p>

            <div className="modal-actions">
              <button
                ref={cancelRef}
                className="button button-ghost"
                onClick={() => close(false)}
              >
                Cancel
              </button>
              <button
                className="button button-danger"
                onClick={() => close(true)}
              >
                {dialog.confirmText || "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}