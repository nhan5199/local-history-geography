import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-explorer-world',
  templateUrl: './explorer-world.html',
  styleUrl: './explorer-world.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.paused]': 'paused()' },
})
export class ExplorerWorld {
  readonly paused = input(false);
}
