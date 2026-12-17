import { Component, computed, inject, input, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DeferLabState, DeferTrigger } from './defer-lab-state';

/**
 * Innehållet i laborationens `@defer`-block. Komponenten används bara inuti `@defer`, så
 * kompilatorn lägger den i en egen JavaScript-fil som hämtas först när ett block triggas.
 */
@Component({
  selector: 'app-deferred-card',
  imports: [MatIconModule],
  template: `
    <mat-icon aria-hidden="true">download_done</mat-icon>
    <span
      >Laddad med <code>{{ label() }}</code></span
    >
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 48px;
      padding: 0 12px;
      border-radius: 12px;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
    }
  `,
})
export class DeferredCard implements OnInit {
  readonly trigger = input.required<DeferTrigger>();
  private readonly state = inject(DeferLabState);
  protected readonly label = computed(() =>
    this.trigger() === 'when' ? 'when unlocked()' : `on ${this.trigger()}`,
  );

  ngOnInit(): void {
    this.state.markLoaded(this.trigger());
  }
}
