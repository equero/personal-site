/**
 * Custom element for the mobile navigation menu.
 *
 * The menu is a `popover` opened by a `popovertarget` button, so the browser
 * handles toggling, Esc, outside-click dismissal, the top layer and
 * `aria-expanded`. This element only places the menu under the site header
 * when it opens, and closes it when the viewport grows past the `sm`
 * breakpoint, where the desktop menu takes over.
 */
export class MobileMenu extends HTMLElement {
  private menu: HTMLElement | null = null;
  private desktop = window.matchMedia("(min-width: 640px)");

  private handleBeforeToggle = (e: Event) => {
    if ((e as ToggleEvent).newState === "open") {
      this.setMenuPosition();
    }
  };

  private handleBreakpoint = (e: MediaQueryListEvent) => {
    if (e.matches && this.menu?.matches(":popover-open")) {
      this.menu.hidePopover();
    }
  };

  connectedCallback(): void {
    this.menu = this.querySelector<HTMLElement>("[popover]");
    if (!this.menu) return;

    this.menu.addEventListener("beforetoggle", this.handleBeforeToggle);
    this.desktop.addEventListener("change", this.handleBreakpoint);
  }

  disconnectedCallback(): void {
    this.menu?.removeEventListener("beforetoggle", this.handleBeforeToggle);
    this.desktop.removeEventListener("change", this.handleBreakpoint);
  }

  // The menu is fixed in the top layer, so `top` is the header's bottom edge
  // in the viewport (never above 0 when the header has scrolled away).
  private setMenuPosition(): void {
    const header = document.getElementById("main-header");
    if (!header || !this.menu) return;

    const top = Math.max(0, header.getBoundingClientRect().bottom);
    this.menu.style.setProperty("--menu-top", `${top}px`);
  }
}

if (!customElements.get("mobile-menu")) {
  customElements.define("mobile-menu", MobileMenu);
}

export default MobileMenu;
