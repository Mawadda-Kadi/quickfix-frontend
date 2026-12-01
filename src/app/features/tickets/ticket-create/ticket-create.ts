import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { TicketService } from '../ticket.service';
import { Category, Priority, CreateTicketRequest } from '../ticket.model';
import { AttachmentService } from '../attachments/attachment.service';


@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './ticket-create.html',
  styleUrl: './ticket-create.scss'
})
export class TicketCreateComponent {

  title = '';
  description = '';
  category: Category = 'OTHER';
  priority: Priority = 'MEDIUM';
  selectedFiles: File[] = [];

  createError = '';
  attachmentError = '';

  constructor(
    private ticketService: TicketService,
    private attachmentService: AttachmentService,
    private router: Router
  ) {}

  createTicket(): void {
    this.createError = '';
    this.attachmentError = '';


    if (!this.title.trim()) {
      this.createError = 'Bitte einen Title eingeben.';
      return; // no POST request is sent
    }

    const request: CreateTicketRequest = {
      title: this.title,
      description: this.description,
      category: this.category,
      priority: this.priority
    };

    this.ticketService.createTicket(request).subscribe({
      next: createdTicket => {

        if (this.selectedFiles.length === 0) {
          this.router.navigate(['/tickets', createdTicket.id]);
          return;
        }

        const uploads = this.selectedFiles.map(file =>
          this.attachmentService.uploadAttachment(createdTicket.id, file)
        );

        forkJoin(uploads).subscribe({
          next: () => {
            this.router.navigate(['/tickets', createdTicket.id]);
          },

          error: error => {
            console.error('Fehler beim Hochladen der Anhänge:', error);
            this.attachmentError = 'Das Ticket wurde erstellt, aber ein Anhang konnte nicht hochgeladen werden.';
          }
        });
      },

      error: error => {
          console.error('Fehler beim Erstellen des Tickets:', error);
          this.createError = 'Das Ticket konnte nicht erstellt werden.';
      }
    });
  }


  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) {
      return;
    }

    this.selectedFiles = Array.from(input.files);
  }

}
