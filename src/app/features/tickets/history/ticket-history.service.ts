import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TicketHistoryResponse } from './ticket-history.model';

@Injectable({
  providedIn: 'root'
})
export class TicketHistoryService {

  private readonly apiUrl =
    'http://localhost:8081/api/tickets';

  constructor(
    private http: HttpClient
  ) {}

  getHistory(
    ticketId: number
  ): Observable<TicketHistoryResponse[]> {

    return this.http.get<TicketHistoryResponse[]>(
      `${this.apiUrl}/${ticketId}/history`
    );
  }
}
