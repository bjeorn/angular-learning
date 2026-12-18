import { Component, computed, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { GLOSSARY } from '../../core/content/glossary';

/** Ordlistan: alla termer i kursen på svenska och engelska, med en sökruta. */
@Component({
  selector: 'app-glossary',
  imports: [MatFormFieldModule, MatInputModule],
  template: `
    <h1>Ordlista</h1>
    <p class="intro">
      Lektionerna är skrivna på svenska, men Angulars dokumentation, felmeddelanden och sökresultat
      är på engelska. Här står varje term på båda språken. I lektionerna är svenska termer
      understrukna med prickar första gången de förekommer. Peka, tryck eller tabba till dem för att
      se den engelska termen.
    </p>
    <p class="intro">
      Vissa begrepp, som <em>guard</em> och <em>interceptor</em>, används på engelska även i
      lektionerna, eftersom det är det namnet man söker på.
    </p>

    <mat-form-field class="search" subscriptSizing="dynamic">
      <mat-label>Sök på svenska eller engelska</mat-label>
      <input
        matInput
        type="search"
        [value]="query()"
        (input)="query.set($any($event.target).value)"
      />
    </mat-form-field>

    <p class="count" role="status">{{ entries().length }} av {{ total }} termer</p>

    <dl>
      @for (entry of entries(); track entry.sv) {
        <div class="entry">
          <dt>
            @if (entry.keptInEnglish) {
              <span lang="en">{{ entry.en }}</span>
              <span class="kept">används på engelska</span>
            } @else {
              <span>{{ entry.sv }}</span>
              <span class="en" lang="en">{{ entry.en }}</span>
            }
          </dt>
          <dd>{{ entry.description }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    :host {
      display: block;
      max-width: 860px;
      margin: 0 auto;
      padding: 24px;
    }
    .intro {
      font: var(--mat-sys-body-large);
      max-width: 70ch;
    }
    .search {
      width: min(100%, 400px);
      margin-top: 8px;
    }
    .count {
      color: var(--mat-sys-on-surface-variant);
    }
    dl {
      margin: 0;
    }
    .entry {
      padding: 12px 0;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }
    dt {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      align-items: baseline;
      font: var(--mat-sys-title-medium);
    }
    .en,
    .kept {
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }
    .en::before {
      content: 'Engelska: ';
    }
    dd {
      margin: 4px 0 0;
    }
  `,
})
export class Glossary {
  protected readonly total = GLOSSARY.length;
  protected readonly query = signal('');

  protected readonly entries = computed(() => {
    const q = this.query().trim().toLowerCase();
    const sorted = [...GLOSSARY].sort((a, b) => a.sv.localeCompare(b.sv, 'sv'));
    return q
      ? sorted.filter((e) => e.sv.toLowerCase().includes(q) || e.en.toLowerCase().includes(q))
      : sorted;
  });
}
