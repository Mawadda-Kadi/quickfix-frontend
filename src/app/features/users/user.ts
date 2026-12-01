import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from './user.service';
import { AuthService } from '../../core/auth/auth.service';
import { UserResponse, UpdateUserRequest, UserRole, CreateUserRequest, ResetPasswordRequest } from './user.model';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './user.html',
  styleUrl: './user.scss'
})
export class UserComponent implements OnInit {

  users = signal<UserResponse[]>([]);
  loading = signal(true);
  loadError = signal('');
  successMessage = signal('');
  newUsername = '';
  newEmail = '';
  newPassword = '';
  newRepeatPassword = '';
  newRole: UserRole = 'USER';
  newEnabled = true;
  resetPasswordUserId: number | null = null;
  resetPassword = '';
  resetRepeatPassword = '';
  resetPasswordError = '';
  resetPasswordLoading = signal(false);
  createError = '';
  createLoading = signal(false);
  userActionLoading = signal<number | null>(null);
  userActionError = signal('');

  showCreateUserModal = signal(false);
  showResetPasswordModal = signal(false);

  constructor(
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  isCurrentUser(user: UserResponse): boolean {
    return user.id === this.authService.getUserId();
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
    this.userActionError.set('');
    this.userActionLoading.set(user.id);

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
            currentUser.id === updatedUser.id ? updatedUser : currentUser)
        );

      this.successMessage.set('Benutzerstatus wurde erfolgreich geändert.');
      this.userActionLoading.set(null);
      },

      error: error => {
        console.error('Fehler beim Ändern des Benutzerstatus:', error);
        this.userActionError.set('Der Benutzerstatus konnte nicht geändert werden.');
        this.userActionLoading.set(null);
      }
    });
  }

  changeUserRole(user: UserResponse, newRole: UserRole): void {

    this.userActionError.set('');
    this.userActionLoading.set(user.id);

    const request: UpdateUserRequest = {
      username: user.username,
      email: user.email,
      role: newRole,
      enabled: user.enabled
    };

    this.userService.updateUser(user.id, request).subscribe({
      next: updatedUser => {
        this.users.update(users =>
          users.map(currentUser =>
            currentUser.id === updatedUser.id ? updatedUser : currentUser
          )
        );

      this.successMessage.set('Benutzerrolle wurde erfolgreich geändert.');
      this.userActionLoading.set(null);
      },

      error: error => {
        console.error('Fehler beim Ändern der Benutzerrolle:', error);
        this.userActionError.set('Die Benutzerrolle konnte nicht geändert werden.');
        this.userActionLoading.set(null);
      }
    });
  }

  createUser(): void {
    this.createError = '';

    if (
      !this.newUsername.trim() ||
      !this.newEmail.trim() ||
      !this.newPassword.trim()
    ) {
      this.createError = 'Bitte alle Pflichtfelder ausfüllen.';
      return;
    }

    if (this.newPassword !== this.newRepeatPassword) {
      this.createError = 'Die Passwörter stimmen nicht überein.';
      return;
    }

    const request: CreateUserRequest = {
      username: this.newUsername,
      email: this.newEmail,
      password: this.newPassword,
      role: this.newRole,
      enabled: this.newEnabled
    };

    this.createLoading.set(true);

    this.userService.createUser(request).subscribe({
      next: createdUser => {
        this.users.update(users => [...users, createdUser]);

        this.newUsername = '';
        this.newEmail = '';
        this.newPassword = '';
        this.newRepeatPassword = '';
        this.newRole = 'USER';
        this.newEnabled = true;
        this.successMessage.set('Benutzer wurde erfolgreich erstellt.');
        this.createLoading.set(false);
        this.showCreateUserModal.set(false);
      },


      error: error => {
        console.error('Fehler beim Erstellen des Benutzers:', error);

        if (error.status === 409 && error.error?.message) {
          this.createError = error.error.message;
        } else {
          this.createError = 'Der Benutzer konnte nicht erstellt werden.'
        }

        this.createLoading.set(false)
      }
    });
  }

  submitPasswordReset(): void {

    this.resetPasswordError = '';

    if (
      !this.resetPassword.trim() ||
      !this.resetRepeatPassword.trim()
    ) {
      this.resetPasswordError =
        'Bitte beide Passwortfelder ausfüllen.';
      return;
    }

    if (this.resetPassword !== this.resetRepeatPassword) {
      this.resetPasswordError =
        'Die Passwörter stimmen nicht überein.';
      return;
    }

    if (this.resetPasswordUserId === null) {
      return;
    }

    const request: ResetPasswordRequest = {
      newPassword: this.resetPassword,
      repeatPassword: this.resetRepeatPassword
    };

    this.resetPasswordLoading.set(true);

    this.userService
      .resetPassword(this.resetPasswordUserId, request)
      .subscribe({
        next: updatedUser => {
          this.users.update(users =>
            users.map(user =>
              user.id === updatedUser.id ? updatedUser : user)
          );

          this.successMessage.set('Passwort wurde erfolgreich zurückgesetzt.');
          this.resetPasswordLoading.set(false);
          this.closeResetPasswordModal();
        },

        error: error => {
          console.error(
            'Fehler beim Zurücksetzen des Passworts:',
            error
          );

          this.resetPasswordError =
            'Das Passwort konnte nicht zurückgesetzt werden.';

          this.resetPasswordLoading.set(false);
        }
      });
  }

  openCreateUserModal(): void {
    this.showCreateUserModal.set(true);
  }

  closeCreateUserModal(): void {
    this.showCreateUserModal.set(false);
    this.newUsername = '';
    this.newEmail = '';
    this.newPassword = '';
    this.newRepeatPassword = '';
    this.newRole = 'USER';
    this.newEnabled = true;
    this.createError = '';
  }

  openResetPasswordModal(user: UserResponse): void {
    this.resetPasswordUserId = user.id;
    this.resetPassword = '';
    this.resetRepeatPassword = '';
    this.resetPasswordError = '';
    this.showResetPasswordModal.set(true);
  }

  closeResetPasswordModal(): void {
    this.showResetPasswordModal.set(false);
    this.resetPasswordUserId = null;
    this.resetPassword = '';
    this.resetRepeatPassword = '';
    this.resetPasswordError = '';
  }
}
