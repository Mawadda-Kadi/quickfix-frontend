import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CreateTicketRequest, TicketResponse, UpdateTicketRequest } from './ticket.model';

@Injectable({
  providedIn: 'root'
})

export class TicketService {

  private readonly apiUrl = 'http://localhost:8081/api/tickets';

  constructor(private http: HttpClient) {}

  getAllTickets(): Observable<TicketResponse[]> {
    return this.http.get<TicketResponse[]>(this.apiUrl);
  }

  getTicketById(id: number): Observable<TicketResponse> {
    return this.http.get<TicketResponse>(`${this.apiUrl}/${id}`);
  }

  createTicket(request: CreateTicketRequest): Observable<TicketResponse> {
    return this.http.post<TicketResponse>(this.apiUrl, request);
  }

  assignSupport(ticketId: number, assignedSupportId: number): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(
      `${this.apiUrl}/${ticketId}/assign`, null,
      {params: { assignedSupportId }}
    );
  }

  removeSupport(ticketId: number, supportUserId: number): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(
        `${this.apiUrl}/${ticketId}/remove-support`, null,
        {params: {supportUserId}}
    );
  }

  resolveTicket(ticketId: number): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(
      `${this.apiUrl}/${ticketId}/resolve`, null
    );
  }

  reopenTicket(ticketId: number): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(
      `${this.apiUrl}/${ticketId}/reopen`, null
    );
  }

  closeTicket(ticketId: number): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(
      `${this.apiUrl}/${ticketId}/close`, null
    );
  }

  updateTicket(
    ticketId: number, request: UpdateTicketRequest, files: File[]): Observable<TicketResponse> {

    const formData = new FormData();

      formData.append('ticket', new Blob(
          [JSON.stringify(request)],
          { type: 'application/json' })
      );

      for (const file of files) {
        formData.append('files', file);
      }

      return this.http.put<TicketResponse>(
        `${this.apiUrl}/${ticketId}`, formData
      );
  }
}
