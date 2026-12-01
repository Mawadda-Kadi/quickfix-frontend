import { Pipe, PipeTransform } from '@angular/core';

import { TicketHistoryResponse } from '../../features/tickets/history/ticket-history.model';

@Pipe({
  name: 'ticketHistoryText',
  standalone: true
})
export class TicketHistoryTextPipe
  implements PipeTransform {

  transform(
    entry: TicketHistoryResponse
  ): string {

    switch (entry.action) {

      case 'TICKET_CREATED':
        return 'Ticket wurde erstellt.';


      case 'TITLE_CHANGED':
        return `Titel geändert: "${entry.oldValue}" → "${entry.newValue}"`;


      case 'DESCRIPTION_CHANGED':
        return 'Beschreibung wurde geändert.';


      case 'CATEGORY_CHANGED':
        return `Kategorie geändert: ${this.categoryLabel(entry.oldValue)} → ${this.categoryLabel(entry.newValue)}`;


      case 'PRIORITY_CHANGED':
        return `Priorität geändert: ${this.priorityLabel(entry.oldValue)} → ${this.priorityLabel(entry.newValue)}`;


      case 'STATUS_CHANGED':
        return `Status geändert: ${this.statusLabel(entry.oldValue)} → ${this.statusLabel(entry.newValue)}`;


      case 'SUPPORT_ASSIGNED':
        return `${entry.newValue} wurde als Support zugewiesen.`;


      case 'SUPPORT_REMOVED':
        return `${entry.oldValue} wurde als Support entfernt.`;


      case 'ATTACHMENT_ADDED':
        return `Anhang "${entry.newValue}" wurde hinzugefügt.`;


      case 'ATTACHMENT_REMOVED':
        return `Anhang "${entry.oldValue}" wurde entfernt.`;


      default:
        return 'Ticket wurde geändert.';
    }
  }


  private statusLabel(
    status: string | null
  ): string {

    switch (status) {
      case 'OPEN':
        return 'Offen';

      case 'IN_PROGRESS':
        return 'In Bearbeitung';

      case 'RESOLVED':
        return 'Gelöst';

      case 'CLOSED':
        return 'Geschlossen';

      default:
        return status ?? '';
    }
  }


  private priorityLabel(
    priority: string | null
  ): string {

    switch (priority) {
      case 'LOW':
        return 'Niedrig';

      case 'MEDIUM':
        return 'Mittel';

      case 'HIGH':
        return 'Hoch';

      case 'CRITICAL':
        return 'Kritisch';

      default:
        return priority ?? '';
    }
  }


  private categoryLabel(
    category: string | null
  ): string {

    switch (category) {
      case 'HARDWARE':
        return 'Hardware';

      case 'SOFTWARE':
        return 'Software';

      case 'NETWORK':
        return 'Netzwerk';

      case 'USER_ACCOUNT':
        return 'Benutzerkonto';

      case 'OTHER':
        return 'Sonstiges';

      default:
        return category ?? '';
    }
  }
}
