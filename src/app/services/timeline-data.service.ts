import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument } from '../models/work-order.model';
import { SAMPLE_WORK_CENTERS, getInitialWorkOrders } from '../data/sample-data';

export type TimelineZoom = 'day' | 'week' | 'month';

@Injectable({
  providedIn: 'root',
})
export class TimelineDataService {
  private workCentersSubject = new BehaviorSubject<WorkCenterDocument[]>(SAMPLE_WORK_CENTERS);
  private workOrdersSubject = new BehaviorSubject<WorkOrderDocument[]>(getInitialWorkOrders());

  workCenters$ = this.workCentersSubject.asObservable();
  workOrders$ = this.workOrdersSubject.asObservable();

  get workCenters(): WorkCenterDocument[] {
    return this.workCentersSubject.value;
  }

  get workOrders(): WorkOrderDocument[] {
    return this.workOrdersSubject.value;
  }

  getWorkOrdersByCenter(workCenterId: string): WorkOrderDocument[] {
    return this.workOrders.filter((wo) => wo.data.workCenterId === workCenterId);
  }

  addWorkOrder(order: WorkOrderDocument): void {
    this.workOrdersSubject.next([...this.workOrders, order]);
  }

  updateWorkOrder(docId: string, updates: Partial<WorkOrderDocument['data']>): void {
    const list = this.workOrders.map((wo) =>
      wo.docId === docId ? { ...wo, data: { ...wo.data, ...updates } } : wo
    );
    this.workOrdersSubject.next(list);
  }

  deleteWorkOrder(docId: string): void {
    this.workOrdersSubject.next(this.workOrders.filter((wo) => wo.docId !== docId));
  }

  getWorkOrder(docId: string): WorkOrderDocument | undefined {
    return this.workOrders.find((wo) => wo.docId === docId);
  }

  /**
   * Check if a date range overlaps with any existing order on the same work center.
   * Exclude order with excludeDocId when editing.
   */
  hasOverlap(
    workCenterId: string,
    startDate: string,
    endDate: string,
    excludeDocId?: string
  ): boolean {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const orders = this.getWorkOrdersByCenter(workCenterId).filter(
      (wo) => wo.docId !== excludeDocId
    );
    for (const wo of orders) {
      const oStart = new Date(wo.data.startDate).getTime();
      const oEnd = new Date(wo.data.endDate).getTime();
      if (start < oEnd && end > oStart) return true;
    }
    return false;
  }

  generateDocId(): string {
    const max = this.workOrders.reduce((acc, wo) => {
      const n = parseInt(wo.docId.replace(/\D/g, ''), 10);
      return isNaN(n) ? acc : Math.max(acc, n);
    }, 0);
    return `WO-${String(max + 1).padStart(3, '0')}`;
  }
}
