import { CourseVersion } from '../../core/models/course.model';
import { DEPENDENCY_INJECTION } from './chapters/dependency-injection/dependency-injection.chapter';
import { FORMS } from './chapters/formular/formular.chapter';
import { HTTP } from './chapters/http/http.chapter';
import { COMPONENTS } from './chapters/komponenter/komponenter.chapter';
import { M2_TO_M3 } from './chapters/m2-till-m3/m2-till-m3.chapter';
import { MATERIAL } from './chapters/material/material.chapter';
import { MODERN_ANGULAR } from './chapters/modern-angular/modern-angular.chapter';
import { ROUTING } from './chapters/routing/routing.chapter';
import { SIGNALS } from './chapters/signals/signals.chapter';
import { TESTING } from './chapters/testning/testning.chapter';
import { TEMPLATES } from './chapters/templates/templates.chapter';

/**
 * Kursen för Angular 22: alla kapitel i den ordning de visas. Lägg till ett kapitel genom att
 * skapa `chapters/<id>/<id>.chapter.ts` och lägga in det här.
 */
export const V22: CourseVersion = {
  id: 'v22',
  label: 'Angular 22',
  angular: '22.3',
  material: '22.3',
  status: 'aktuell',
  highlights:
    'OnPush som standard, zoneless, signalbaserade API:er och Material 3 med design tokens.',
  chapters: [
    MODERN_ANGULAR,
    SIGNALS,
    TEMPLATES,
    COMPONENTS,
    DEPENDENCY_INJECTION,
    ROUTING,
    FORMS,
    HTTP,
    MATERIAL,
    M2_TO_M3,
    TESTING,
  ],
};
