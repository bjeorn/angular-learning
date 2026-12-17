import { InjectionToken } from '@angular/core';
import { V22 } from '../../versions/v22/v22.course';
import { CourseVersion } from '../models/course.model';

/**
 * Alla kursversioner, nyaste först. Den första med status `aktuell` är standard.
 * Lägg till en version genom att skapa `versions/<id>/<id>.course.ts` och lägga in den här.
 */
export const VERSIONS: readonly CourseVersion[] = [V22];

/** Token så att tester och tjänster kan få egna versioner. */
export const COURSE_VERSIONS = new InjectionToken<readonly CourseVersion[]>('COURSE_VERSIONS', {
  providedIn: 'root',
  factory: () => VERSIONS,
});

/** Versionen nya besökare hamnar i: den första med status `aktuell`, annars den första. */
export function defaultVersion(versions: readonly CourseVersion[]): CourseVersion {
  return versions.find((v) => v.status === 'aktuell') ?? versions[0];
}
