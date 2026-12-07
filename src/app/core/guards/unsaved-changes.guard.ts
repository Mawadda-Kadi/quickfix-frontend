import { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  hasChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = component => {

  if (!component.hasChanges()) {
    return true;
  }

  return confirm('Es gibt ungespeicherte Änderungen. Möchten Sie die Seite wirklich verlassen?');
};
