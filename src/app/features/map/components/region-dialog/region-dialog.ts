import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, afterNextRender, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RegionArt, regionIntroduction } from '../region-art/region-art';
import type { MapRegion } from '../../models/map-region';

@Component({
  selector: 'app-region-dialog',
  imports: [RouterLink, RegionArt],
  template: `
    <dialog #dialog aria-labelledby="region-dialog-title" aria-describedby="region-dialog-description" (cancel)="dismiss($event)" (click)="backdrop($event)">
      <div class="dialog-content">
        <button type="button" class="dialog-close" aria-label="Đóng thông tin vùng đất" (click)="dismiss()" autofocus>×</button>
        <app-region-art [region]="region()" />
        <div class="dialog-copy">
          <span class="eyebrow">⌖ MỖI VÙNG ĐẤT, MỘT CÂU CHUYỆN</span>
          <h2 id="region-dialog-title">{{ region().type }} {{ region().name }}</h2>
          <p id="region-dialog-description">{{ description() }}</p>
          <a class="region-cta" [routerLink]="['/regions', region().id]">Khám phá vùng đất <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </dialog>
  `,
  styles: `
    dialog { width: min(660px, calc(100vw - 28px)); max-height: calc(100dvh - 32px); padding: 0; border: 1px solid var(--ui-line); border-radius: 30px; background: var(--ui-surface); color: #294e42; box-shadow: 0 24px 90px #173e4244; animation: dialog-arrive 300ms var(--ui-ease); }
    dialog::backdrop { background: #163e3acc; backdrop-filter: blur(5px); }
    .dialog-content { position: relative; padding: 1rem; }
    .dialog-close { position: absolute; z-index: 1; top: 1.5rem; left: 1.5rem; width: 44px; height: 44px; border: 2px solid #426552; border-radius: 50%; background: #fffdf5; color: #294e42; font-size: 1.6rem; }
    .dialog-copy { padding: 1.25rem .7rem .7rem; }
    .eyebrow { font-size: .72rem; font-weight: 900; letter-spacing: .08em; }
    h2 { margin: .5rem 0 .75rem; font-weight: 900; font-size: clamp(1.7rem, 5vw, 2.4rem); }
    p { line-height: 1.7; }
    .region-cta { display: flex; justify-content: space-between; padding: 1rem 1.2rem; border: 2px solid #426552; border-radius: 16px; background: var(--storybook-sun); color: #294e42; text-decoration: none; font-weight: 900; box-shadow: 0 4px 0 #b6c9a4; }
    @keyframes dialog-arrive { from { opacity: 0; transform: translateY(16px) scale(.98); } }
    @media (prefers-reduced-motion: reduce) { dialog { animation: none; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegionDialog {
  readonly region = input.required<MapRegion>();
  readonly closed = output<void>();
  readonly description = computed(() => regionIntroduction(this.region()));
  @ViewChild('dialog') private dialog!: ElementRef<HTMLDialogElement>;
  constructor() {
    afterNextRender(() => this.dialog.nativeElement.showModal());
  }
  dismiss(event?: Event): void {
    event?.preventDefault();
    // Remove native modal focus containment before the map restores its trigger.
    this.dialog.nativeElement.close?.();
    this.closed.emit();
  }
  backdrop(event: MouseEvent): void {
    if (event.target !== this.dialog.nativeElement) return;
    const rect = this.dialog.nativeElement.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) this.dismiss();
  }
}
