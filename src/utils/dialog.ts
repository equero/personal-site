/**
 * Whether the browser supports `<dialog closedby>` (light dismiss without JavaScript).
 * Safari does not, so dialogs that use `closedby="any"` also need {@link isBackdropClick}.
 */
export const supportsClosedBy =
  typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;

type Box = Pick<DOMRect, "top" | "right" | "bottom" | "left">;

/**
 * Checks whether a point falls inside a box, edges included.
 *
 * @param box - The box, usually from `getBoundingClientRect()`.
 * @param x - Horizontal position in viewport pixels.
 * @param y - Vertical position in viewport pixels.
 */
export function isPointInBox(box: Box, x: number, y: number): boolean {
  return box.left <= x && x <= box.right && box.top <= y && y <= box.bottom;
}

/**
 * Detects a click on a modal dialog's `::backdrop`. Backdrop clicks target the dialog
 * itself but land outside its box. Clicks on the dialog's own padding land inside it.
 *
 * @param dialog - The open modal dialog.
 * @param event - The click event received by the dialog.
 */
export function isBackdropClick(dialog: HTMLDialogElement, event: MouseEvent): boolean {
  if (event.target !== dialog) return false;
  return !isPointInBox(dialog.getBoundingClientRect(), event.clientX, event.clientY);
}
