import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TicketService } from '../ticket.service';
import { TicketResponse, UpdateTicketRequest, TicketStatus, Category, Priority } from '../ticket.model';
import { UserService } from '../../users/user.service';
import { UserResponse } from '../../users/user.model';
import { AttachmentComponent } from '../attachments/attachment';
import { TicketHistoryComponent } from '../history/ticket-history';
import { CommentComponent } from '../comments/comment';
import { AuthService } from '../../../core/auth/auth.service';
import { StatusLabelPipe } from '../../../shared/pipes/status-label.pipe';
import { PriorityLabelPipe } from '../../../shared/pipes/priority-label.pipe';
import { CategoryLabelPipe } from '../../../shared/pipes/category-label.pipe';

@Component({
  selector: 'app-ticket-edit',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    StatusLabelPipe,
    PriorityLabelPipe,
    CategoryLabelPipe,
    DatePipe,
    AttachmentComponent,
    CommentComponent,
    TicketHistoryComponent
  ],
  templateUrl: './ticket-edit.html',
  styleUrl: './ticket-edit.scss'
})
export class TicketEditComponent implements OnInit {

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
          this.updateLoading.set(false);

          this.router.navigate(['/tickets', updatedTicket.id]);
        },

        error: error => {
          console.error('Fehler beim Aktualisieren des Tickets:', error);
          this.updateError = 'Das Ticket konnte nicht aktualisiert werden.';
          this.updateLoading.set(false);
        }
    });
  }
}
