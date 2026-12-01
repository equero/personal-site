import { describe, expect, it } from "vitest";
import { isBackdropClick, isPointInBox } from "@/utils/dialog";

const box = { top: 100, right: 500, bottom: 400, left: 200 };

describe("Dialog Utils functions", () => {
  describe("isPointInBox function", () => {
    it("is true for a point inside the box", () => {
      expect(isPointInBox(box, 300, 250)).toBe(true);
    });

    it("is true on the edges", () => {
      expect(isPointInBox(box, 200, 100)).toBe(true);
      expect(isPointInBox(box, 500, 400)).toBe(true);
    });

    it("is false for a point on any side of the box", () => {
      expect(isPointInBox(box, 199, 250)).toBe(false);
      expect(isPointInBox(box, 501, 250)).toBe(false);
      expect(isPointInBox(box, 300, 99)).toBe(false);
      expect(isPointInBox(box, 300, 401)).toBe(false);
    });
  });

  describe("isBackdropClick function", () => {
    const dialog = { getBoundingClientRect: () => box } as unknown as HTMLDialogElement;
    const click = (target: unknown, clientX: number, clientY: number) =>
      ({ target, clientX, clientY }) as unknown as MouseEvent;

    it("is true for a click on the dialog outside its box", () => {
      expect(isBackdropClick(dialog, click(dialog, 50, 50))).toBe(true);
    });

    it("is false for a click on the dialog inside its box (its padding)", () => {
      expect(isBackdropClick(dialog, click(dialog, 300, 250))).toBe(false);
    });

    it("is false for a click on content inside the dialog", () => {
      expect(isBackdropClick(dialog, click({}, 50, 50))).toBe(false);
    });
  });
});
