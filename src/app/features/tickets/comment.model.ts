export interface CommentResponse {
  id: number;
  text: string;
  authorId: number;
  authorUsername: string;
  createdAt: string;
}

export interface CreateCommentRequest {
  text: string;
}
