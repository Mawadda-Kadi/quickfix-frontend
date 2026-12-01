import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CommentResponse, CreateCommentRequest } from './comment.model';

@Injectable({
  providedIn: 'root'
})

export class CommentService {

  private readonly apiUrl = 'http://localhost:8081/api/tickets';

  constructor(private http: HttpClient) {}

  getComments(ticketId: number): Observable<CommentResponse[]> {
    return this.http.get<CommentResponse[]>(
      `${this.apiUrl}/${ticketId}/comments`
    );
  }

  createComment(ticketId: number, request: CreateCommentRequest): Observable<CommentResponse> {
    return this.http.post<CommentResponse>(
      `${this.apiUrl}/${ticketId}/comments`, request
    );
  }


}
