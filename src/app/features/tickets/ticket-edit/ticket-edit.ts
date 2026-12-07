import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { TicketService } from '../ticket.service';
import { TicketResponse, UpdateTicketRequest, TicketStatus, Category, Priority } from '../ticket.model';
import { UserService } from '../../users/user.service';
import { UserResponse } from '../../users/user.model';
import { AttachmentComponent } from '../attachments/attachment';
import { TicketHistoryComponent } from '../history/ticket-history';
import { CommentComponent } from '../comments/comment';
import { AuthService } from '../../../core/auth/auth.service';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';


@Component({
  selector: 'app-ticket-edit',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    AttachmentComponent,
    CommentComponent,
    TicketHistoryComponent,

    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDividerModule
  ],
  templateUrl: './ticket-edit.html',
  styleUrl: './ticket-edit.scss'
})
export class TicketEditComponent implements OnInit, HasUnsavedChanges {

  ticket = signal<TicketResponse | null>(null);
  editTitle = '';
  editDescription = '';
  editCategory: Category = 'OTHER';
  editPriority: Priority = 'MEDIUM';
  editStatus: TicketStatus = 'OPEN';
  supportUsers = signal<UserResponse[]>([]);
  selectedSupportId: number | null = null;
  assignedSupportIds: number[] = [];
  newFiles: File[] = [];
  attachmentIdsToDelete: number[] = [];

  updateError = '';
  updateLoading = signal(false);
  loading = signal(true);
  loadError = signal('');
  supportUsersLoading = signal(false);
  supportUsersError = signal('');


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService,
    private authService: AuthService,
    private userService: UserService
  ) {}

  canManageTicket(): boolean {
    const role = this.authService.getRole();
    return role === 'SUPPORT' || role === 'ADMIN';
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.loading.set(true);
    this.loadError.set('');

    if (this.canManageTicket()) {
      this.loadSupportUsers();
    }

    this.ticketService.getTicketById(id).subscribe({
      next: ticket => {
        console.log('Ticket vom Backend:', ticket);
        this.ticket.set(ticket);
        this.editTitle = ticket.title;
        this.editDescription = ticket.description;
        this.editCategory = ticket.category;
        this.editPriority = ticket.priority;
        this.editStatus = ticket.status;
        this.assignedSupportIds = ticket.assignedSupports.map(support => support.id);
        this.loading.set(false);
      },

      error: error => {
        console.error('Fehler beim Laden des Tickets:', error);
        this.loadError.set('Das Ticket konnte nicht geladen werden.');
        this.loading.set(false);
      }
    });
  }


  resolveTicket(): void {

    if (this.editStatus !== 'IN_PROGRESS') {
      return;
    }

    this.editStatus = 'RESOLVED';
  }


  reopenTicket(): void {

    if (this.editStatus !== 'IN_PROGRESS' && this.editStatus !== 'RESOLVED') {
      return;
    }

    this.editStatus = 'OPEN';
    this.assignedSupportIds = [];
  }


  closeTicket(): void {

    if (this.editStatus !== 'RESOLVED') {
      return;
    }

    this.editStatus = 'CLOSED';
  }


  loadSupportUsers(): void {
    this.supportUsersLoading.set(true);
    this.supportUsersError.set('');

    this.userService.getSupportUsers().subscribe({
      next: users => {
        this.supportUsers.set(users);
        this.supportUsersLoading.set(false);
      },

      error: error => {
        console.error('Fehler beim Laden der Support-Benutzer:', error);
        this.supportUsersError.set('Die Support-Benutzer konnten nicht geladen werden.');
        this.supportUsersLoading.set(false);
      }
    });
  }


  getSupportUsername(supportId: number): string {

    const fromSupportUsers = this.supportUsers().find(support => support.id === supportId);

    if (fromSupportUsers) {
      return fromSupportUsers.username;
    }

    const fromTicket =this.ticket()?.assignedSupports.find(support => support.id === supportId);

    return fromTicket?.username ?? `Support #${supportId}`;
  }


  assignSupport(): void {

    if (this.selectedSupportId === null) {
      return;
    }

     if (this.assignedSupportIds.includes(this.selectedSupportId)) {
        return;
      }

    this.assignedSupportIds = [...this.assignedSupportIds, this.selectedSupportId];

    if (this.editStatus === 'OPEN') {
      this.editStatus = 'IN_PROGRESS';
    }

    this.selectedSupportId = null;
  }

  isSupportAlreadyAssigned(supportId: number): boolean {
    return this.assignedSupportIds.includes(supportId);
  }


  removeSupport(supportUserId: number): void {

    this.assignedSupportIds =
      this.assignedSupportIds.filter(
        id => id !== supportUserId
      );

    if (
      this.assignedSupportIds.length === 0 &&
      this.editStatus === 'IN_PROGRESS'
    ) {
      this.editStatus = 'OPEN';
    }
  }

  canRemoveSupport(supportUserId: number): boolean {
    const role = this.authService.getRole();
    const currentUserId = this.authService.getUserId();

    return role === 'ADMIN' || currentUserId === supportUserId;
  }

  canUploadAttachments(): boolean {
    const currentTicket = this.ticket();
    const currentUserId = this.authService.getUserId();
    const role = this.authService.getRole();

    if (!currentTicket || currentUserId === null) {
      return false;
    }

    const isAdmin = role === 'ADMIN';
    const isCreator = currentTicket.creatorId === currentUserId;
    const isAssignedSupport = this.assignedSupportIds.includes(currentUserId);

    return isAdmin || isCreator || isAssignedSupport;
  }

  canSelectStatus(status: TicketStatus): boolean {

    const currentStatus = this.ticket()?.status;

    if (!currentStatus) {
      return false;
    }

    // Current status can always remain selected
    if (status === currentStatus) {
      return true;
    }

    switch (currentStatus) {

      case 'OPEN':
        return (status === 'IN_PROGRESS' && this.assignedSupportIds.length > 0);

      case 'IN_PROGRESS':
        return (status === 'OPEN' || status === 'RESOLVED');

      case 'RESOLVED':
        return (status === 'OPEN' || status === 'CLOSED');

      case 'CLOSED':
        return false;
    }
  }

  changeStatus(status: TicketStatus): void {

    if (!this.canSelectStatus(status)) {
      return;
    }

    this.editStatus = status;

    // OPEN tickets must not have assigned support
    if (status === 'OPEN') {
      this.assignedSupportIds = [];
    }
  }

  hasChanges(): boolean {

    const currentTicket = this.ticket();

    if (!currentTicket) {
      return false;
    }

    const currentSupportIds = currentTicket.assignedSupports.map(support => support.id);

    const supportChanged = currentSupportIds.length !== this.assignedSupportIds.length
      ||
      currentSupportIds.some(id => !this.assignedSupportIds.includes(id));

    return (
      this.editTitle.trim() !== currentTicket.title
      ||
      this.editDescription !== currentTicket.description
      ||
      this.editCategory !== currentTicket.category
      ||
      this.editPriority !== currentTicket.priority
      ||
      this.editStatus !== currentTicket.status
      ||
      supportChanged
      ||
      this.newFiles.length > 0
      ||
      this.attachmentIdsToDelete.length > 0
    );
  }

  saveTicket(): void {

    const currentTicket = this.ticket();

    if (!currentTicket) {
      return;
    }

    this.updateError = '';

    if (!this.editTitle.trim()) {
      this.updateError = 'Bitte einen Titel eingeben.';
      return;
    }

    const request: UpdateTicketRequest = {
      title: this.editTitle,
      description: this.editDescription,
      category: this.editCategory,
      priority: this.editPriority,
      status: this.editStatus,
      assignedSupportIds: this.assignedSupportIds,
      attachmentIdsToDelete: this.attachmentIdsToDelete
    };

    this.updateLoading.set(true);

    this.ticketService.updateTicket(currentTicket.id, request, this.newFiles).subscribe({
        next: updatedTicket => {
          this.ticket.set(updatedTicket);

          // before navigating, reset the draft
          this.editTitle = updatedTicket.title;
          this.editDescription = updatedTicket.description;
          this.editCategory = updatedTicket.category;
          this.editPriority = updatedTicket.priority;
          this.editStatus = updatedTicket.status;
          this.assignedSupportIds = updatedTicket.assignedSupports.map(support => support.id);
          this.newFiles = [];
          this.attachmentIdsToDelete = [];
          this.updateLoading.set(false);

          this.router.navigate(['/tickets', updatedTicket.id]);
        },

        error: error => {
          console.error('Fehler beim Aktualisieren des Tickets:', error);
          this.updateError = this.getErrorMessage(error);
          this.updateLoading.set(false);
        }
    });
  }

  isClosed(): boolean {
    return this.ticket()?.status === 'CLOSED';
  }

  // ------------------ Die Hilfsmethoden ------------------

  private getErrorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      if (
        error.error &&
        typeof error.error === 'object' &&
        'message' in error.error &&
        typeof error.error.message === 'string'
      ) {
        return error.error.message;
      }

      if (typeof error.error === 'string') {
        return error.error;
      }

      if (error.status === 403) {
        return 'Sie haben keine Berechtigung für diese Aktion.';
      }

      if (error.status === 404) {
        return 'Das Ticket wurde nicht gefunden.';
      }

      if (error.status === 0) {
        return 'Der Server ist nicht erreichbar.';
      }
    }

    return 'Das Ticket konnte nicht aktualisiert werden.';
  }
}
