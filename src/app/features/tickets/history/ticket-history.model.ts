export type TicketHistoryAction =
  | 'TICKET_CREATED'
  | 'TICKET_UPDATED'
  | 'TITLE_CHANGED'
  | 'DESCRIPTION_CHANGED'
  | 'CATEGORY_CHANGED'
  | 'PRIORITY_CHANGED'
  | 'STATUS_CHANGED'
  | 'SUPPORT_ASSIGNED'
  | 'SUPPORT_REMOVED'
  | 'ATTACHMENT_ADDED'
  | 'ATTACHMENT_REMOVED';

export interface TicketHistoryResponse {
  id: number;
  action: TicketHistoryAction;
  oldValue: string | null;
  newValue: string | null;
  changedById: number | null;
  changedByUsername: string;
  createdAt: string;
}
