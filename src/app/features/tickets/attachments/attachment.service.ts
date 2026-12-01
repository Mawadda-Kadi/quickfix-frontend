import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AttachmentResponse } from './attachment.model';

@Injectable({
  providedIn: 'root'
})
export class AttachmentService {

  private apiUrl = 'http://localhost:8081/api/tickets';

  constructor(
    private http: HttpClient
  ) {}

  // ------------------ Get Attachments ------------------

  getAttachments(ticketId: number): Observable<AttachmentResponse[]> {

    return this.http.get<AttachmentResponse[]>(
      `${this.apiUrl}/${ticketId}/attachments`
    );
  }

  // ------------------ Upload Attachment ------------------

  uploadAttachment(ticketId: number, file: File): Observable<AttachmentResponse> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<AttachmentResponse>(
      `${this.apiUrl}/${ticketId}/attachments`, formData
    );
  }

  // ------------------ Get Attachment ------------------

  getAttachmentFile(ticketId: number, attachmentId: number): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/${ticketId}/attachments/${attachmentId}`,
      { responseType: 'blob'}
    );
  }

  // ------------------ Delete Attachment ------------------

    deleteAttachment(ticketId: number, attachmentId: number): Observable<void> {

      return this.http.delete<void>(
        `${this.apiUrl}/${ticketId}/attachments/${attachmentId}`
      );
    }
}
