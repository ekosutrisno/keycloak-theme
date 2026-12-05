import { useEffect } from "react";

/** Asks the browser to confirm leaving the page (reload, close, external link) while `dirty`. */
export function useUnsavedChanges(dirty: boolean, target: Window = window) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers need returnValue set to show the prompt.
      event.returnValue = "";
    };
    target.addEventListener("beforeunload", warn);
    return () => target.removeEventListener("beforeunload", warn);
  }, [dirty, target]);
}
