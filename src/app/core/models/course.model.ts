import { Chapter } from './lesson.model';

/**
 * En kursversion: allt innehåll för en viss version av Angular och Angular Material.
 *
 * Varje version har eget innehåll under `versions/<id>/` och egna URL:er under `/<id>/...`.
 * En ny version läggs till genom att kopiera den senaste mappen, uppdatera innehållet och
 * registrera versionen i `core/content/versions.ts`.
 */
export interface CourseVersion {
  /** URL-segment, t.ex. `v22` -> `/v22/kapitel/signals`. */
  readonly id: string;
  /** Kort namn som visas i gränssnittet, t.ex. `Angular 22`. */
  readonly label: string;
  /** Versionerna innehållet är skrivet och testat mot. */
  readonly angular: string;
  readonly material: string;
  /** `aktuell` är den version nya besökare hamnar i. */
  readonly status: CourseVersionStatus;
  /** En mening om vad som är nytt eller utmärkande för versionen. */
  readonly highlights: string;
  readonly chapters: readonly Chapter[];
}

export type CourseVersionStatus = 'aktuell' | 'äldre' | 'förhandsversion';
