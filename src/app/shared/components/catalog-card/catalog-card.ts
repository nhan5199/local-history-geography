import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { Reveal } from '../../directives/reveal';
import { DepthHover } from '../../directives/depth-hover';

@Component({
  selector: 'a[appCatalogCard], button[appCatalogCard]',
  template: '<ng-content />',
  styleUrl: './catalog-card.scss',
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: Reveal, inputs: ['revealDelay'] }, DepthHover],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogCard {}
