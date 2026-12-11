import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MediaLibraryService, type MediaAsset } from '../../../../core/firebase/media-library.service';
import { BookList } from './book-list';

describe('BookList', () => {
  const demo: MediaAsset = {
    id: 'demo-book', kind: 'book', title: 'Sách mẫu', description: 'PDF để thử lật trang.',
  };
  const list = vi.fn<() => Promise<MediaAsset[]>>();

  beforeEach(async () => {
    list.mockReset();
    await TestBed.configureTestingModule({
      imports: [BookList],
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideRouter([]), { provide: MediaLibraryService, useValue: { list } }],
    }).compileComponents();
  });

  it('shows books from the media library and links to the selected reader', async () => {
    list.mockResolvedValue([demo]);
    const fixture = TestBed.createComponent(BookList);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('.book-volume');
    expect(list).toHaveBeenCalledWith('book');
    expect(link?.textContent).toContain('Sách mẫu');
    expect(link?.getAttribute('href')).toBe('/books/demo-book');
  });

  it('sorts quoted grades numerically and does not fetch PDFs to make the illustrated covers', async () => {
    list.mockResolvedValue([
      { ...demo, id: 'grade-10', title: 'Địa lý Lớp 10' },
      { ...demo, id: 'grade-3', title: 'Địa lý Lớp 3' },
      demo,
    ]);
    const fixture = TestBed.createComponent(BookList);
    fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect([...page.querySelectorAll('.book-title')].map(element => element.textContent?.trim()))
      .toEqual(['Địa lý Lớp 3', 'Địa lý Lớp 10', 'Sách mẫu']);
    expect(page.querySelector('.shelf-heading')?.textContent).toContain('Bìa minh họa');
    expect(list).toHaveBeenCalledTimes(1);
  });

  it('opens the selected cover in a modal and restores focus when it closes', async () => {
    list.mockResolvedValue([demo]);
    const fixture = TestBed.createComponent(BookList);
    fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const dialog = page.querySelector<HTMLDialogElement>('dialog')!;
    const cover = page.querySelector<HTMLAnchorElement>('.book-volume')!;
    const showModal = vi.fn(() => { dialog.open = true; });
    const close = vi.fn(() => { dialog.open = false; dialog.dispatchEvent(new Event('close')); });
    Object.defineProperty(dialog, 'showModal', { configurable: true, value: showModal });
    Object.defineProperty(dialog, 'close', { configurable: true, value: close });
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    cover.dispatchEvent(click);
    fixture.detectChanges();
    expect(click.defaultPrevented).toBe(true);
    expect(showModal).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('#popup-book-title')?.textContent).toContain('Sách mẫu');
    expect(dialog.querySelector('[role="status"]')?.textContent).toContain('Đang mở sách');
    dialog.querySelector<HTMLButtonElement>('.book-dialog-close')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedBook()).toBeNull();
    expect(document.activeElement).toBe(cover);
  });

  it('offers retry after a catalog error', async () => {
    list.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([demo]);
    const fixture = TestBed.createComponent(BookList);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('[role="alert"]')).toBeTruthy();
    page.querySelector<HTMLButtonElement>('.books-state button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(page.querySelector('.book-volume')?.textContent).toContain('Sách mẫu');
  });
});
