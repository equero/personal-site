/**
 * Custom element that implements an auto-highlighting table of contents.
 *
 * Highlights the TOC link for the heading currently closest to the top of the viewport,
 * and marks it with `aria-current` so screen readers get the same state. An
 * `IntersectionObserver` re-checks only when a heading crosses the 120 px line, instead
 * of on every scroll frame. Registers itself as the `<table-of-contents>` custom element.
 */
/** Distance in px from the top of the viewport where a heading becomes the active one. */
const ACTIVE_LINE = 120;

export class TableOfContents extends HTMLElement {
  private tocLinks: NodeListOf<HTMLAnchorElement> = {} as NodeListOf<HTMLAnchorElement>;
  private headings: NodeListOf<HTMLHeadingElement> = {} as NodeListOf<HTMLHeadingElement>;
  private observer: IntersectionObserver | null = null;
  private boundLinkClick = this.handleLinkClick.bind(this);

  connectedCallback(): void {
    this.tocLinks = this.querySelectorAll("a") as NodeListOf<HTMLAnchorElement>;
    this.headings = document.querySelectorAll(
      "h1, h2, h3, h4, h5, h6",
    ) as NodeListOf<HTMLHeadingElement>;

    if (!this.tocLinks.length || !this.headings.length) {
      return;
    }

    this.setupEventListeners();
    this.updateTOC();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    for (const link of Array.from(this.tocLinks)) {
      link.removeEventListener("click", this.boundLinkClick);
    }
  }

  private setupEventListeners(): void {
    for (const link of Array.from(this.tocLinks)) {
      link.addEventListener("click", this.boundLinkClick);
    }

    // The -120px top margin puts the line where a heading becomes active. Threshold 1 fires
    // when a heading's top crosses that line, threshold 0 when its bottom does.
    this.observer = new IntersectionObserver(() => this.updateTOC(), {
      rootMargin: `-${ACTIVE_LINE}px 0px 0px 0px`,
      threshold: [0, 1],
    });
    for (const heading of Array.from(this.headings)) {
      this.observer.observe(heading);
    }
  }

  // On mobile (viewport < 1024 px), collapses the parent `<details>` 300 ms after a link click
  // to allow the scroll animation to complete before the TOC closes.
  private handleLinkClick(): void {
    const details = this.closest("details");
    if (details && window.innerWidth < 1024) {
      setTimeout(() => {
        details.removeAttribute("open");
      }, 300);
    }
  }

  /**
   * Determines the currently "active" heading and updates TOC link styles accordingly.
   *
   * Two-pass algorithm:
   * 1. Find the last heading whose top edge is at or above the {@link ACTIVE_LINE} (closest to it).
   * 2. If no heading has crossed the threshold (page top), fall back to the first heading with a positive `top`.
   */
  updateTOC(): void {
    let current = "";
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const heading of Array.from(this.headings)) {
      const rect = heading.getBoundingClientRect();
      const distance = Math.abs(rect.top - ACTIVE_LINE);

      if (rect.top <= ACTIVE_LINE && distance < closestDistance) {
        closestDistance = distance;
        current = heading.id;
      }
    }

    if (!current) {
      for (const heading of Array.from(this.headings)) {
        const rect = heading.getBoundingClientRect();
        if (rect.top > 0 && !current) {
          current = heading.id;
        }
      }
    }

    for (const link of Array.from(this.tocLinks)) {
      const isActive = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }
}

export function initTableOfContents(): void {
  if (!customElements.get("table-of-contents")) {
    customElements.define("table-of-contents", TableOfContents);
  }
}

// Auto-initialize
initTableOfContents();

export default TableOfContents;
