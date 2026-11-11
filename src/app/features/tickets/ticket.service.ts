import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CreateTicketRequest, TicketResponse } from './ticket.model';
import { CommentResponse, CreateCommentRequest } from './comment.model';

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
    return this.http.post<TicketResponse>(
      this.apiUrl,
      request
    );
  }

  getComments(ticketId: number): Observable<CommentResponse[]> {
    return this.http.get<CommentResponse[]>(
      `${this.apiUrl}/${ticketId}/comments`
    );
  }

  createComment(ticketId: number, request: CreateCommentRequest): Observable<CommentResponse> {
    return this.http.post<CommentResponse>(
      `${this.apiUrl}/${ticketId}/comments`,
      request
    );
  }

  assignSupport(ticketId: number, assignedSupportId: number): Observable<TicketResponse> {
    return this.http.patch<TicketResponse>(
      `${this.apiUrl}/${ticketId}/resolve`, null,
      {
        params: { assignedSupportId }
      }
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
}
