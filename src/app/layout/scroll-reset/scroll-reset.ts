import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  Injector,
} from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

/**
 * Nollställer scrollen i ett eget scrollområde (här `mat-sidenav-content`) när sidan byts.
 *
 * Routerns inbyggda `withInMemoryScrolling` scrollar bara själva fönstret, men i appen är det
 * sidonavigeringens innehållsyta som scrollar. Därför sköter vi det här:
 * - Ny sida (länk i menyn, knapp): börja högst upp.
 * - Bakåt/framåt i webbläsaren: återställ positionen sidan hade.
 * - Byte av bara #fragment eller query på samma sida: rör inte scrollen.
 */
@Directive({ selector: '[appScrollReset]' })
export class ScrollReset {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly positions = new Map<number, number>();

  constructor() {
    const router = inject(Router);
    let currentId = 0;
    let currentPath = router.url.split(/[?#]/)[0];
    let restoreTo: number | undefined;

    const subscription = router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.positions.set(currentId, this.element.scrollTop);
        const restoredId = event.restoredState?.navigationId;
        restoreTo = restoredId === undefined ? undefined : this.positions.get(restoredId);
      } else if (event instanceof NavigationEnd) {
        currentId = event.id;
        const path = event.urlAfterRedirects.split(/[?#]/)[0];
        const pathChanged = path !== currentPath;
        currentPath = path;
        if (restoreTo !== undefined) {
          const top = restoreTo;
          afterNextRender(() => (this.element.scrollTop = top), { injector: this.injector });
        } else if (pathChanged) {
          this.element.scrollTop = 0;
        }
      }
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
