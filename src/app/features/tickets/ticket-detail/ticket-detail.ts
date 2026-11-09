import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TicketService } from '../ticket.service';
import { TicketResponse } from '../ticket.model';
import { CommentResponse } from '../comment.model';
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
  loading = signal(true);
  loadError = signal('');
  newComment = '';
  commentError = '';

  constructor(
    private route: ActivatedRoute,
    private ticketService: TicketService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.loading.set(true);
    this.loadError.set('');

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
}
