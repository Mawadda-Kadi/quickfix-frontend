import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { TicketService } from '../ticket.service';
import { TicketResponse } from '../ticket.model';
import { AttachmentComponent } from '../attachments/attachment';
import { CommentComponent } from '../comments/comment'
import { TicketHistoryComponent } from '../history/ticket-history';

import { StatusLabelPipe } from '../../../shared/pipes/status-label.pipe';
import { PriorityLabelPipe } from '../../../shared/pipes/priority-label.pipe';
import { CategoryLabelPipe } from '../../../shared/pipes/category-label.pipe';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [
    RouterLink,
    StatusLabelPipe,
    PriorityLabelPipe,
    CategoryLabelPipe,
    DatePipe,
    AttachmentComponent,
    CommentComponent,
    TicketHistoryComponent
  ],
  templateUrl: './ticket-detail.html',
  styleUrl: './ticket-detail.scss'
})
export class TicketDetailComponent implements OnInit {

  ticket = signal<TicketResponse | null>(null);
  loading = signal(true);
  loadError = signal('');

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
      },

      error: error => {
        console.error('Fehler beim Laden des Tickets:', error);
        this.loadError.set('Das Ticket konnte nicht geladen werden.');
        this.loading.set(false);
      }
    });
  }

}
