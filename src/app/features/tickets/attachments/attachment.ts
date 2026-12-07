import { Component, EventEmitter, Input, Output, OnInit, signal } from '@angular/core';
import { AttachmentService } from './attachment.service';
import { AttachmentResponse } from './attachment.model';
import { LightboxComponent } from './lightbox/lightbox';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-attachment',
  standalone: true,
  imports: [ LightboxComponent ],
  templateUrl: './attachment.html',
  styleUrl: './attachment.scss'
})
export class AttachmentComponent implements OnInit {

  @Input() ticketId!: number;
  @Input() canUpload = false;
  @Input() readonly = true;

  @Input() selectedFiles: File[] = [];
  @Output() selectedFilesChange = new EventEmitter<File[]>();

  @Input() attachmentIdsToDelete: number[] = [];
  @Output() attachmentIdsToDeleteChange = new EventEmitter<number[]>();

  attachments = signal<AttachmentResponse[]>([]);
  previewUrls = signal<Record<number, string>>({});
  viewerIndex = signal<number | null>(null);

  uploadError = '';
  loadError = signal('');
  loading = signal(false);

  constructor(
    private attachmentService: AttachmentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadAttachments();
  }

  // ------------------ Load Attachment ------------------

  loadAttachments(): void {
    this.loading.set(true);
    this.loadError.set('');

    this.attachmentService.getAttachments(this.ticketId).subscribe({
        next: attachments => {

          this.attachments.set(attachments);
          attachments.forEach(attachment => {this.loadPreview(attachment.id);});
          this.loading.set(false);
        },

        error: error => {
          console.error('Fehler beim Laden der Anhänge:', error);
          this.loadError.set('Die Anhänge konnten nicht geladen werden.');
          this.loading.set(false);
        }
      });
  }

  // ------------------ Select multiple Files ------------------

  onFilesSelected(event: Event): void {

    const input =event.target as HTMLInputElement;

    if (!input.files) {
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxFileSize = 5 * 1024 * 1024;

    const files = Array.from(input.files);

    for (const file of files) {

      if (!allowedTypes.includes(file.type)) {
        this.uploadError = 'Nur JPG-, PNG-, GIF- und WEBP-Dateien sind erlaubt.';
        input.value = '';
        return;
      }

      if (file.size > maxFileSize) {
        this.uploadError = 'Die Datei darf maximal 5 MB groß sein.';
        input.value = '';
        return;
      }
    }

    this.uploadError = '';
    this.selectedFiles = [...this.selectedFiles, ...files];
    this.selectedFilesChange.emit(this.selectedFiles);
    input.value = '';
  }

  // ------------------ Remove Selected Files ------------------

  removeSelectedFile(index: number): void {

    this.selectedFiles = this.selectedFiles.filter((_, currentIndex) =>currentIndex !== index);
    this.selectedFilesChange.emit(this.selectedFiles);
  }

  // ------------------ Load Preview ------------------

  loadPreview(attachmentId: number): void {

    this.attachmentService.getAttachmentFile(this.ticketId, attachmentId).subscribe({
        next: blob => {

          const imageUrl = URL.createObjectURL(blob);

          this.previewUrls.update(urls => ({...urls, [attachmentId]: imageUrl}));
        },

        error: error => {
          console.error('Fehler beim Laden der Vorschau:',error);
        }
      });
  }

  // ------------------ Open Viewer ------------------

  openViewer(index: number): void {
    this.viewerIndex.set(index);
  }

  // ------------------ Close Viewer ------------------

  closeViewer(): void {
    this.viewerIndex.set(null);
  }

  // ------------------ Previous Image in Viewer ------------------

  previousImage(): void {
    const index = this.viewerIndex();

    if (index === null) {
      return;
    }

    const newIndex =
      index === 0
        ? this.attachments().length - 1
        : index - 1;

    this.viewerIndex.set(newIndex);
  }

  // ------------------ Next Image in Viewer ------------------

  nextImage(): void {
    const index = this.viewerIndex();

    if (index === null) {
      return;
    }

    const newIndex =
      index === this.attachments().length - 1
        ? 0
        : index + 1;

    this.viewerIndex.set(newIndex);
  }

  // ------------------ Download Attachment ------------------

  downloadAttachment(attachment: AttachmentResponse): void {

    this.attachmentService
      .getAttachmentFile(this.ticketId, attachment.id)
      .subscribe({
        next: blob => {

          const url = URL.createObjectURL(blob);

          const link = document.createElement('a');

          link.href = url;
          link.download = attachment.fileName;

          link.click();

          URL.revokeObjectURL(url);
        },

        error: error => {
          console.error('Fehler beim Herunterladen:', error);
        }
      });
  }

  // ------------------ Remove Attachment ------------------

  removeAttachment(attachmentId: number): void {

    if (!this.attachmentIdsToDelete.includes(attachmentId)) {
      this.attachmentIdsToDelete = [...this.attachmentIdsToDelete, attachmentId];

      this.attachmentIdsToDeleteChange.emit(this.attachmentIdsToDelete);
    }

    const previewUrl = this.previewUrls()[attachmentId];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    this.attachments.update(attachments => attachments.filter(attachment =>attachment.id !== attachmentId));
  }

  // ------------------ Can Remove Attachment ------------------

  canDeleteAttachment(attachment: AttachmentResponse): boolean {

    if (this.readonly) {
      return false;
    }

    const role = this.authService.getRole();
    const currentUserId = this.authService.getUserId();

    return (
      role === 'ADMIN' ||
      currentUserId === attachment.uploadedById
    );
  }
}
