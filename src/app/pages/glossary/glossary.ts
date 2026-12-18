import { Component, computed, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { GLOSSARY } from '../../core/content/glossary';

/** Ordlistan: kursens tekniska termer på engelska med en kort förklaring på svenska. */
@Component({
  selector: 'app-glossary',
  imports: [MatFormFieldModule, MatInputModule],
  template: `
    <h1>Ordlista</h1>
    <p class="intro">
      Tekniska termer står på engelska i kursen, precis som i Angulars dokumentation, felmeddelanden
      och sökresultat. Här förklaras varje term kort på svenska.
    </p>

    <mat-form-field class="search" subscriptSizing="dynamic">
      <mat-label>Sök term eller förklaring</mat-label>
      <input
        matInput
        type="search"
        [value]="query()"
        (input)="query.set($any($event.target).value)"
      />
    </mat-form-field>

    <p class="count" role="status">{{ entries().length }} av {{ total }} termer</p>

    <dl>
      @for (entry of entries(); track entry.term) {
        <div class="entry">
          <dt>
            <span lang="en">{{ entry.term }}</span>
            @if (entry.sv) {
              <span class="sv">i lektionerna ibland: {{ entry.sv }}</span>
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
    .sv {
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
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
    const sorted = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, 'en'));
    return q
      ? sorted.filter((e) =>
          [e.term, e.sv ?? '', e.description].some((text) => text.toLowerCase().includes(q)),
        )
      : sorted;
  });
}
