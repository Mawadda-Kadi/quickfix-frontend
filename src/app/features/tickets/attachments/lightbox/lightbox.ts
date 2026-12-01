import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AttachmentResponse } from '../attachment.model';

@Component({
  selector: 'app-lightbox',
  standalone: true,
  templateUrl: './lightbox.html',
  styleUrl: './lightbox.scss'
})
export class LightboxComponent {

  @Input() attachments: AttachmentResponse[] = [];
  @Input() previewUrls: Record<number, string> = {};
  @Input() currentIndex = 0;
  @Output() close = new EventEmitter<void>();

  // ------------------ Previous Image in Viewer ------------------

  previousImage(): void {
    if (this.currentIndex === 0) {
      this.currentIndex = this.attachments.length - 1;
    } else {
      this.currentIndex--;
    }
  }

  // ------------------ Next Image in Viewer ------------------

  nextImage(): void {
    if (this.currentIndex === this.attachments.length - 1) {
      this.currentIndex = 0;
    } else {
      this.currentIndex++;
    }
  }

  // ------------------ Request to Close Viewer ------------------

  requestClose(): void {
    this.close.emit();
  }
}
