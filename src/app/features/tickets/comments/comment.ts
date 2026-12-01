import { Component, OnInit, signal, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { CommentService } from './comment.service';
import { CommentResponse, CreateCommentRequest } from './comment.model';

@Component({
  selector: 'app-comment',
  standalone: true,
  imports: [FormsModule, DatePipe],
  templateUrl: './comment.html',
  styleUrl: './comment.scss'
})

export class CommentComponent implements OnInit {

  @Input() ticketId!: number;
  @Input() readonly = false;
  comments = signal<CommentResponse[]>([]);
  newComment = '';
  commentError = '';
  loading = signal(true);
  loadError = signal('');

  constructor(
    private commentService: CommentService
  ) {}

  ngOnInit(): void {
    this.loadComments();
  }

  loadComments(): void {

    this.loading.set(true);
    this.loadError.set('');

    this.commentService.getComments(this.ticketId).subscribe({
      next: comments => {
        this.comments.set(comments);
        this.loading.set(false);
      },

      error: error => {
        console.error('Fehler beim Laden der Kommentare:', error);
        this.loadError.set('Die Kommentare konnten nicht geladen werden.');
        this.loading.set(false);
      }
    });
  }

  createComment(): void {

    this.commentError = '';

    if (!this.newComment.trim()) {
      this.commentError = 'Bitte einen Kommentar eingeben.';
      return;
    }

    this.commentService.createComment(this.ticketId, { text: this.newComment }).subscribe({
      next: comment => {
        this.comments.update(comments => [...comments, comment]);
        this.newComment = '';
      },

      error: error => {
        console.error('Fehler beim Erstellen des Kommentars:', error);
        this.commentError = 'Der Kommentar konnte nicht erstellt werden.';
      }
    });
  }
}
