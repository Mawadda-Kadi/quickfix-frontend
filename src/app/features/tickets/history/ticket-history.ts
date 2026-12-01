import { Component, Input, OnInit, signal} from '@angular/core';
import { DatePipe } from '@angular/common';

import { TicketHistoryResponse } from './ticket-history.model';
import { TicketHistoryService } from './ticket-history.service';
import { TicketHistoryTextPipe } from '../../../shared/pipes/ticket-history-text.pipe';

@Component({
  selector: 'app-ticket-history',
  standalone: true,
  imports: [DatePipe, TicketHistoryTextPipe],
  templateUrl: './ticket-history.html',
  styleUrl: './ticket-history.scss'
})
export class TicketHistoryComponent implements OnInit {

  @Input() ticketId!: number;

  history =
    signal<TicketHistoryResponse[]>([]);

  loading = signal(true);
  loadError = signal('');

  constructor(
    private ticketHistoryService:
      TicketHistoryService
  ) {}

  ngOnInit(): void {
    this.loadHistory();
  }


  loadHistory(): void {

    this.loading.set(true);
    this.loadError.set('');

    this.ticketHistoryService
      .getHistory(this.ticketId)
      .subscribe({

        next: history => {
          this.history.set(history);
          this.loading.set(false);
        },

        error: error => {
          console.error(
            'Fehler beim Laden des Ticketverlaufs:',
            error
          );

          this.loadError.set(
            'Der Ticketverlauf konnte nicht geladen werden.'
          );

          this.loading.set(false);
        }
      });
  }
}
