import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TicketService } from '../ticket.service';
import { TicketResponse } from '../ticket.model';
import { UserService } from '../../users/user.service';
import { UserResponse } from '../../users/user.model';
import { CommentResponse } from '../comment.model';
import { AuthService } from '../../../core/auth/auth.service';
import { StatusLabelPipe } from '../../../shared/pipes/status-label.pipe';
import { PriorityLabelPipe } from '../../../shared/pipes/priority-label.pipe';
import { CategoryLabelPipe } from '../../../shared/pipes/category-label.pipe';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    StatusLabelPipe,
    PriorityLabelPipe,
    CategoryLabelPipe,
    DatePipe
  ],
  templateUrl: './ticket-detail.html',
  styleUrl: './ticket-detail.scss'
})
export class TicketDetailComponent implements OnInit {

  ticket = signal<TicketResponse | null>(null);
  comments = signal<CommentResponse[]>([]);
  supportUsers = signal<UserResponse[]>([]);
  selectedSupportId: number | null = null;
  loading = signal(true);
  loadError = signal('');
  actionError = '';
  actionLoading = signal(false);
  supportUsersLoading = signal(false);
  supportUsersError = signal('');
  newComment = '';
  commentError = '';

  constructor(
    private route: ActivatedRoute,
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
        this.loading.set(false);
        this.loadComments(ticket.id);
      },

      error: error => {
        console.error('Fehler beim Laden des Tickets:', error);
        this.loadError.set('Das Ticket konnte nicht geladen werden.');
        this.loading.set(false);
      }
    });
  }

  loadComments(ticketId: number): void {
    this.ticketService.getComments(ticketId).subscribe({
      next: comments => {
        this.comments.set(comments);
      },

      error: error => {
        console.error('Fehler beim Laden der Kommentare:', error);
      }
    });
  }

  createComment(ticketId: number): void {
    this.commentError = '';

    if (!this.newComment.trim()) {
      this.commentError = 'Bitte einen Kommentar eingeben.';
      return;
    }

    this.ticketService.createComment(
      ticketId,
      { text: this.newComment }
    ).subscribe({
      next: comment => {
        this.comments.update(comments => [...comments, comment]);
        this.newComment = '';
      },

      error: error => {
        console.error('Fehler beim Erstellen des Kommentars:', error);
        this.commentError = 'Der Kommentar konnte nicht erstellt werden.';
      }
    });
  }

  resolveTicket(ticketId: number): void {
    this.actionError = '';
    this.actionLoading.set(true);

    this.ticketService.resolveTicket(ticketId).subscribe({
      next: updatedTicket => {
        this.ticket.set(updatedTicket);
        this.actionLoading.set(false);
      },

      error: error => {
        console.error('Fehler beim Lösen des Tickets:', error);
        this.actionError = 'Das Ticket konnte nicht gelöst werden.';
        this.actionLoading.set(false);
      }
    });
  }

  reopenTicket(ticketId: number): void {
    this.actionError = '';
    this.actionLoading.set(true);

    this.ticketService.reopenTicket(ticketId).subscribe({
      next: updatedTicket => {
        this.ticket.set(updatedTicket);
        this.actionLoading.set(false);
      },

      error: error => {
        console.error('Fehler beim Wiederöffnen des Tickets:', error);
        this.actionError = 'Das Ticket konnte nicht wieder geöffnet werden.';
        this.actionLoading.set(false);
      }
    });
  }

  closeTicket(ticketId: number): void {
    this.actionError = '';
    this.actionLoading.set(true);

    this.ticketService.closeTicket(ticketId).subscribe({
      next: updatedTicket => {
        this.ticket.set(updatedTicket);
        this.actionLoading.set(false);
      },

      error: error => {
        console.error('Fehler beim Schließen des Tickets:', error);
        this.actionError = 'Das Ticket konnte nicht geschlossen werden.';
        this.actionLoading.set(false);
      }
    });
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

  assignSupport(ticketId: number): void {
    this.actionError = '';
    this.actionLoading.set(true);

    if (this.selectedSupportId === null) {
      return;
    }

    this.ticketService.assignSupport(
      ticketId,
      this.selectedSupportId
    ).subscribe({
      next: updatedTicket => {
        this.ticket.set(updatedTicket);
        this.selectedSupportId = null;
        this.actionLoading.set(false);
      },

      error: error => {
        console.error('Fehler beim Zuweisen des Supports:', error);
        this.actionError = 'Der Support konnte nicht zugewiesen werden.';
        this.actionLoading.set(false);
      }
    });
  }
}
