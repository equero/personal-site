import { isBackdropClick, supportsClosedBy } from "@/utils/dialog";

export class PortfolioPage extends HTMLElement {
  private cleanupFns: (() => void)[] = [];

  connectedCallback(): void {
    this.setupChangelogDialogs();
    this.setupSeeMore();
  }

  disconnectedCallback(): void {
    for (const cleanup of this.cleanupFns) {
      cleanup();
    }
    this.cleanupFns = [];
  }

  private addListener(element: Element, event: string, handler: EventListener): void {
    element.addEventListener(event, handler);
    this.cleanupFns.push(() => element.removeEventListener(event, handler));
  }

  private setupChangelogDialogs(): void {
    const openButtons = this.querySelectorAll(".changelog-open");

    for (const button of Array.from(openButtons)) {
      this.addListener(button, "click", () => {
        const targetId = button.getAttribute("data-target");
        if (!targetId) return;

        const dialog = document.getElementById(targetId);
        if (dialog instanceof HTMLDialogElement) {
          dialog.showModal();
          this.updateScrollFade(dialog);
        }
      });
    }

    const dialogs = this.querySelectorAll<HTMLDialogElement>(".changelog-dialog");

    for (const dialog of Array.from(dialogs)) {
      const scrollArea = dialog.querySelector(".changelog-scroll");
      if (scrollArea) {
        this.addListener(scrollArea, "scroll", () => this.updateScrollFade(dialog));
      }

      const closeButton = dialog.querySelector(".changelog-close");
      if (closeButton) {
        this.addListener(closeButton, "click", () => dialog.close());
      }

      // closedby="any" closes on a backdrop click natively; this is the fallback.
      if (!supportsClosedBy) {
        this.addListener(dialog, "click", (event) => {
          if (isBackdropClick(dialog, event as MouseEvent)) dialog.close();
        });
      }
    }
  }

  private updateScrollFade(dialog: HTMLDialogElement): void {
    // CSS draws the fade with a scroll-driven animation (see global.css).
    if (CSS.supports("animation-timeline: scroll()")) return;
    const scrollArea = dialog.querySelector(".changelog-scroll");
    const fade = dialog.querySelector(".changelog-fade");
    if (!scrollArea || !fade) return;

    const atEnd =
      scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight <= 1;
    fade.classList.toggle("opacity-0", atEnd);
  }

  private refreshFadeFor(element: Element): void {
    const dialog = element.closest("dialog");
    if (dialog) this.updateScrollFade(dialog);
  }

  // The page height changes when a "See more" <details> opens or closes. The toggle
  // event does not bubble, so listen on each one.
  private setupSeeMore(): void {
    for (const details of Array.from(this.querySelectorAll(".changelog-more"))) {
      this.addListener(details, "toggle", () => this.refreshFadeFor(details));
    }
  }
}

if (!customElements.get("portfolio-page")) {
  customElements.define("portfolio-page", PortfolioPage);
}

export default PortfolioPage;
