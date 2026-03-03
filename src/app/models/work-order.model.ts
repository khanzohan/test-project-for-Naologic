/**
 * Work order status - matches spec: open | in-progress | complete | blocked
 */
export type WorkOrderStatus = 'open' | 'in-progress' | 'complete' | 'blocked';

/**
 * Work order document - ERP-style document with docId, docType, data
 */
export interface WorkOrderDocument {
  docId: string;
  docType: 'workOrder';
  data: {
    name: string;
    workCenterId: string;
    status: WorkOrderStatus;
    startDate: string; // ISO date (YYYY-MM-DD)
    endDate: string;
  };
}

export const WORK_ORDER_STATUS_LABELS: Record<WorkOrderStatus, string> = {
  'open': 'Open',
  'in-progress': 'In Progress',
  'complete': 'Complete',
  'blocked': 'Blocked',
};
