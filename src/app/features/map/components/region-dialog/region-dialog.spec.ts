import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RegionDialog } from './region-dialog';

describe('region dialog focus handoff', () => {
  afterEach(() => { TestBed.resetTestingModule(); vi.restoreAllMocks(); });

  it('ends native modal focus containment before telling the map to restore focus', async () => {
    await TestBed.configureTestingModule({ imports: [RegionDialog], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(RegionDialog);
    fixture.componentRef.setInput('region', { id: '26170', name: 'Trị An', type: 'Phường', path: 'M0 0h100v100H0Z', cx: 50, cy: 50 });
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    // jsdom does not implement native modal behavior.
    dialog.showModal = () => dialog.setAttribute('open', '');
    dialog.close = () => dialog.removeAttribute('open');
    await fixture.whenStable();
    dialog.setAttribute('open', '');
    let closedWhileModal = true;
    fixture.componentInstance.closed.subscribe(() => { closedWhileModal = dialog.open; });
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(closedWhileModal).toBe(false);

    dialog.setAttribute('open', '');
    closedWhileModal = true;
    (fixture.nativeElement.querySelector('.dialog-close') as HTMLButtonElement).click();
    expect(closedWhileModal).toBe(false);
  });
});
