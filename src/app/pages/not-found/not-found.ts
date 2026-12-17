import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, MatButtonModule],
  template: `
    <h1>Sidan finns inte</h1>
    <p>Länken kan vara fel, eller så har lektionen flyttats.</p>
    <a matButton="filled" routerLink="/">Till kursens startsida</a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
