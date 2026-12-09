/**
 * Custom element that manages a dismissible note announcement banner.
 *
 * On close, the banner slides out with a CSS transition and the note's slug is
 * persisted to `localStorage` so the banner is not shown again for the same note.
 * Registers itself as the `<note-announcement>` custom element.
 */
export class NoteAnnouncement extends HTMLElement {
  private announcement: HTMLElement | null;
  private closeButton: HTMLButtonElement | null;
  private readMoreLink: HTMLAnchorElement | null;
  /** `localStorage` key used to store the slug of the last dismissed note. */
  private readonly storageKey = "note-announcement-closed";

  constructor() {
    super();
    this.announcement = document.getElementById("note-announcement");
    this.closeButton = document.getElementById("close-note-announcement") as HTMLButtonElement;
    this.readMoreLink = document.getElementById("read-more-link") as HTMLAnchorElement;
    this.init();
  }

  private init(): void {
    if (!this.announcement || !this.closeButton) {
      return;
    }

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    this.closeButton?.addEventListener("click", this.handleClose.bind(this));
    this.readMoreLink?.addEventListener("click", this.handleReadMoreClick.bind(this));
  }

  // Remembers the dismissal and lets the link navigate right away: the page
  // view transition already animates the change, so there's nothing to wait for.
  private handleReadMoreClick(): void {
    this.rememberClosed();
  }

  async handleClose(): Promise<void> {
    const announcement = this.announcement;
    if (!announcement) return;

    this.rememberClosed();
    announcement.style.transform = "translateX(100%)";
    announcement.style.opacity = "0";

    // Wait for the slide-out transition itself instead of guessing its length.
    // With no transition running (e.g. reduced motion) this resolves at once.
    await Promise.allSettled(announcement.getAnimations().map((animation) => animation.finished));
    announcement.style.display = "none";
  }

  private rememberClosed(): void {
    const noteSlug = this.announcement?.getAttribute("data-note-slug");
    if (noteSlug) localStorage.setItem(this.storageKey, noteSlug);
  }
}

if (!customElements.get("note-announcement")) {
  customElements.define("note-announcement", NoteAnnouncement);
}

export default NoteAnnouncement;
