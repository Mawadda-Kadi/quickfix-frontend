import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'roleLabel',
  standalone: true
})
export class RoleLabelPipe implements PipeTransform {

  transform(role: string): string {
    switch (role) {
      case 'USER':
        return 'Benutzer';

      case 'SUPPORT':
        return 'Support';

      case 'ADMIN':
        return 'Administrator';

      default:
        return role;
    }
  }
}
