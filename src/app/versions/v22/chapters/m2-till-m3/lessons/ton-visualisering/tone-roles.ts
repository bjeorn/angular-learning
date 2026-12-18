import { Component, computed, signal } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

/** Primärpaletten i Materials `$azure-palette`, ton för ton. */
export const AZURE: readonly { readonly ton: number; readonly hex: string }[] = [
  { ton: 0, hex: '#000000' },
  { ton: 10, hex: '#001b3f' },
  { ton: 20, hex: '#002f65' },
  { ton: 25, hex: '#003a7a' },
  { ton: 30, hex: '#00458f' },
  { ton: 35, hex: '#0050a5' },
  { ton: 40, hex: '#005cbb' },
  { ton: 50, hex: '#0074e9' },
  { ton: 60, hex: '#438fff' },
  { ton: 70, hex: '#7cabff' },
  { ton: 80, hex: '#abc7ff' },
  { ton: 90, hex: '#d7e3ff' },
  { ton: 95, hex: '#ecf0ff' },
  { ton: 98, hex: '#f9f9ff' },
  { ton: 99, hex: '#fdfbff' },
  { ton: 100, hex: '#ffffff' },
];

export type Lage = 'light' | 'dark';

/** Vilken ton varje roll tar i Material 22 (core/tokens/m3/_md-sys-color.scss). */
export const ROLLER: Record<Lage, readonly { readonly roll: string; readonly ton: number }[]> = {
  light: [
    { roll: 'primary', ton: 40 },
    { roll: 'on-primary', ton: 100 },
    { roll: 'primary-container', ton: 90 },
    { roll: 'on-primary-container', ton: 30 },
  ],
  dark: [
    { roll: 'primary', ton: 80 },
    { roll: 'on-primary', ton: 20 },
    { roll: 'primary-container', ton: 30 },
    { roll: 'on-primary-container', ton: 90 },
  ],
};

export function hex(ton: number): string {
  return AZURE.find((t) => t.ton === ton)!.hex;
}

/** Visualisering: tonerna i en palett och vilken ton varje color role tar i ljust och mörkt läge. */
@Component({
  selector: 'app-tone-roles',
  imports: [MatButtonToggleModule],
  template: `
    <mat-button-toggle-group aria-label="Läge" [value]="lage()" (change)="lage.set($event.value)">
      <mat-button-toggle value="light">Ljust läge</mat-button-toggle>
      <mat-button-toggle value="dark">Mörkt läge</mat-button-toggle>
    </mat-button-toggle-group>

    <ol class="strip" aria-label="Toner i azure-paletten">
      @for (t of toner; track t.ton) {
        <li [class.used]="anvand().has(t.ton)">
          <span class="swatch" [style.background]="t.hex"></span>
          <span class="tone">{{ t.ton }}</span>
        </li>
      }
    </ol>

    <table>
      <thead>
        <tr>
          <th scope="col">Roll</th>
          <th scope="col">Ton</th>
          <th scope="col">Färg</th>
        </tr>
      </thead>
      <tbody>
        @for (r of roller(); track r.roll) {
          <tr>
            <th scope="row">
              <code>{{ r.roll }}</code>
            </th>
            <td>{{ r.ton }}</td>
            <td><span class="chip" [style.background]="hex(r.ton)"></span> {{ hex(r.ton) }}</td>
          </tr>
        }
      </tbody>
    </table>

    <div class="samples" [style.background]="lage() === 'light' ? '#faf9fd' : '#121316'">
      <span
        class="sample"
        [style.background]="hex(roller()[0].ton)"
        [style.color]="hex(roller()[1].ton)"
      >
        primary / on-primary
      </span>
      <span
        class="sample"
        [style.background]="hex(roller()[2].ton)"
        [style.color]="hex(roller()[3].ton)"
      >
        primary-container / on-primary-container
      </span>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .strip {
      display: grid;
      grid-template-columns: repeat(16, minmax(0, 1fr));
      gap: 2px;
      list-style: none;
      padding: 0;
      margin: 12px 0;
    }
    li {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .swatch {
      width: 100%;
      height: 32px;
      border-radius: 4px;
      border: 1px solid var(--mat-sys-outline-variant);
    }
    .tone {
      font: var(--mat-sys-label-small);
      color: var(--mat-sys-on-surface-variant);
    }
    li.used .swatch {
      outline: 3px solid var(--mat-sys-primary);
      outline-offset: 1px;
    }
    li.used .tone {
      color: var(--mat-sys-on-surface);
      font-weight: 700;
    }
    table {
      border-collapse: collapse;
      margin-bottom: 12px;
    }
    th,
    td {
      text-align: left;
      padding: 4px 12px 4px 0;
    }
    .chip {
      display: inline-block;
      width: 14px;
      height: 14px;
      vertical-align: middle;
      border-radius: 3px;
      border: 1px solid var(--mat-sys-outline-variant);
    }
    .samples {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      padding: 16px;
      border-radius: var(--mat-sys-corner-medium);
    }
    .sample {
      padding: 10px 16px;
      border-radius: var(--mat-sys-corner-full);
      font: var(--mat-sys-label-large);
    }
  `,
})
export class ToneRoles {
  protected readonly toner = AZURE;
  protected readonly hex = hex;
  protected readonly lage = signal<Lage>('light');
  protected readonly roller = computed(() => ROLLER[this.lage()]);
  protected readonly anvand = computed(() => new Set(this.roller().map((r) => r.ton)));
}
