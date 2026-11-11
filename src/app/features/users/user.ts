import { Component, OnInit, signal } from '@angular/core';
import { UserService } from './user.service';
import { UserResponse, UpdateUserRequest } from './user.model';
import { RoleLabelPipe } from '../../shared/pipes/role-label.pipe';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [RoleLabelPipe],
  templateUrl: './user.html',
  styleUrl: './user.scss'
})
export class UserComponent implements OnInit {

  users = signal<UserResponse[]>([]);
  loading = signal(true);
  loadError = signal('');

  constructor(
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.loadError.set('');

    this.userService.getAllUsers().subscribe({
      next: users => {
        this.users.set(users);
        this.loading.set(false);
      },

      error: error => {
        console.error('Fehler beim Laden der Benutzer:', error);
        this.loadError.set('Die Benutzer konnten nicht geladen werden.');
        this.loading.set(false);
      }
    });
  }

  toggleUserStatus(user: UserResponse): void {

    const request: UpdateUserRequest = {
      username: user.username,
      email: user.email,
      role: user.role,
      enabled: !user.enabled
    };

    this.userService.updateUser(user.id, request).subscribe({
      next: updatedUser => {
        this.users.update(users =>
          users.map(currentUser =>
            currentUser.id === updatedUser.id
              ? updatedUser
              : currentUser
          )
        );
      },

      error: error => {
        console.error(
          'Fehler beim Ändern des Benutzerstatus:',
          error
        );
      }
    });
  }
}
