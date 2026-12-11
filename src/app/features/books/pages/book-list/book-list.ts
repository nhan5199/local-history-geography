import { CatalogHeader, matchesCatalogTitle } from '../../../../shared/components/catalog-header/catalog-header';
import { ChangeDetectorRef, Component, DestroyRef, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MediaLibraryService, type MediaAsset } from '../../../../core/firebase/media-library.service';
import { BookReader } from '../book-reader/book-reader';

const byTitle = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
const bookGrade = ({ title }: MediaAsset): number | null => {
  const grade = /\blớp\s*([1-9]|1[0-2])(?!\d)/iu.exec(title)?.[1];
  return grade ? Number(grade) : null;
};
const coverColors = ['ochre', 'fern', 'blue', 'brick', 'plum'] as const;

@Component({
  selector: 'app-book-list',
  imports: [CatalogHeader, RouterLink, BookReader],
  templateUrl: './book-list.html',
  styleUrl: './book-list.scss',
})
export class BookList {
  readonly query = signal('');
  private readonly library = inject(MediaLibraryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  readonly books = signal<MediaAsset[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  @ViewChild('readerDialog', { static: true }) private readerDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('openingShell', { static: true }) private openingShell!: ElementRef<HTMLElement>;
  @ViewChild('coverFlap', { static: true }) private coverFlap!: ElementRef<HTMLElement>;
  @ViewChild('openingFront', { static: true }) private openingFront!: ElementRef<HTMLElement>;
  readonly selectedBook = signal<MediaAsset | null>(null);
  readonly opening = signal(false);
  private openingToken = 0;
  private openingAnimations: Animation[] = [];
  private trigger: HTMLElement | null = null;

  readonly filteredBooks = computed(() => this.books()
    .filter(book => matchesCatalogTitle(book.title, this.query()))
    .map(book => ({ book, grade: bookGrade(book) }))
    .sort((a, b) => (a.grade ?? 999) - (b.grade ?? 999) || byTitle.compare(a.book.title, b.book.title))
    .map((entry, index) => ({ ...entry, color: coverColors[(entry.grade !== null ? (entry.grade - 2 + coverColors.length) : index) % coverColors.length] })));

  constructor() {
    this.destroyRef.onDestroy(() => { this.openingToken++; this.stopAnimations(); });
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    try { this.books.set(await this.library.list('book')); }
    catch { this.error.set(true); }
    finally { this.loading.set(false); }
  }

  readerHref(id: string): string {
    return this.location.prepareExternalUrl(this.router.serializeUrl(this.router.createUrlTree(['/books', id])));
  }

  async openBook(event: MouseEvent, entry: { book: MediaAsset; color: string }, link: HTMLAnchorElement): Promise<void> {
    const dialog = this.readerDialog.nativeElement;
    // Keep native open-in-tab, copying the URL and direct routing available.
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    if (dialog.open) return;

    this.trigger = link;
    this.selectedBook.set(entry.book);
    const shell = this.openingShell.nativeElement;
    const flap = this.coverFlap.nativeElement;
    shell.dataset['color'] = entry.color;
    const face = link.querySelector('.book-face') ?? link;
    this.openingFront.nativeElement.replaceChildren(...Array.from(face.children, node => node.cloneNode(true)));
    const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canAnimate = !reducedMotion && typeof shell.animate === 'function';
    this.opening.set(canAnimate);
    // Set the accessible title and opening state before the dialog takes focus.
    this.changeDetector.detectChanges();
    dialog.showModal();
    if (!canAnimate) return;
    const token = ++this.openingToken;
    const from = link.getBoundingClientRect();
    const visibleCenter = dialog.getBoundingClientRect();
    const targetX = visibleCenter.x + visibleCenter.width / 2;
    const targetY = visibleCenter.y + Math.min(visibleCenter.height * .46, window.innerHeight * .46);
    const originX = from.left + from.width / 2;
    const originY = Math.max(from.height / 2, Math.min(window.innerHeight - from.height / 2, from.top + from.height / 2));
    shell.style.setProperty('--opening-w', `${from.width}px`);
    shell.style.setProperty('--opening-h', `${from.height}px`);
    this.openingAnimations = [];
    try {
      this.openingAnimations.push(flap.animate([
        { transform: 'rotateY(0deg)', offset: 0 },
        { transform: 'rotateY(-149deg)', offset: .55 },
        { transform: 'rotateY(-157deg)', offset: 1 },
      ], { duration: 590, easing: 'cubic-bezier(.22,.75,.27,1)', fill: 'forwards' }));
      this.openingAnimations.push(shell.animate([
        { transform: `translate(${originX}px,${originY}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: 0 },
        { transform: `translate(${originX}px,${originY}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: .38 },
        { transform: `translate(${targetX}px,${targetY}px) translate(-50%,-50%) scale(1.58)`, opacity: 1, offset: .82 },
        { transform: `translate(${targetX}px,${targetY}px) translate(-50%,-50%) scale(1.7)`, opacity: 0, offset: 1 },
      ], { duration: 590, easing: 'cubic-bezier(.35,.1,.18,1)', fill: 'forwards' }));
      await Promise.all(this.openingAnimations.map(animation => animation.finished));
    } catch {
      // A closed dialog cancels its animation. Unsupported animation falls back to the reader.
    } finally {
      if (token === this.openingToken) {
        this.stopAnimations();
        this.opening.set(false);
      }
    }
  }

  closeBook(): void { this.readerDialog.nativeElement.close(); }

  onDialogClosed(): void {
    this.openingToken++;
    this.stopAnimations();
    this.opening.set(false);
    this.selectedBook.set(null);
    if (this.trigger?.isConnected) this.trigger.focus({ preventScroll: true });
    this.trigger = null;
  }

  private stopAnimations(): void {
    this.openingAnimations.forEach(animation => animation.cancel());
    this.openingAnimations = [];
  }
}
