import { WorkCenterDocument } from '../models/work-center.model';
import { WorkOrderDocument } from '../models/work-order.model';

/**
 * Sample work centers - at least 5 with realistic manufacturing names per spec
 */
export const SAMPLE_WORK_CENTERS: WorkCenterDocument[] = [
  { docId: 'WC-001', docType: 'workCenter', data: { name: 'Extrusion Line A' } },
  { docId: 'WC-002', docType: 'workCenter', data: { name: 'CNC Machine 1' } },
  { docId: 'WC-003', docType: 'workCenter', data: { name: 'Assembly Station' } },
  { docId: 'WC-004', docType: 'workCenter', data: { name: 'Quality Control' } },
  { docId: 'WC-005', docType: 'workCenter', data: { name: 'Packaging Line' } },
];

/**
 * Sample work orders - at least 8, all 4 statuses, one work center with multiple non-overlapping orders
 * Date ranges relative to "today" so the timeline always shows data
 */
function getSampleWorkOrders(): WorkOrderDocument[] {
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  const day = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d;
  };

  return [
    {
      docId: 'WO-001',
      docType: 'workOrder',
      data: {
        name: 'Pipe Batch 100',
        workCenterId: 'WC-001',
        status: 'complete',
        startDate: fmt(day(-10)),
        endDate: fmt(day(-8)),
      },
    },
    {
      docId: 'WO-002',
      docType: 'workOrder',
      data: {
        name: 'Pipe Batch 101',
        workCenterId: 'WC-001',
        status: 'in-progress',
        startDate: fmt(day(-2)),
        endDate: fmt(day(2)),
      },
    },
    {
      docId: 'WO-003',
      docType: 'workOrder',
      data: {
        name: 'Pipe Batch 102',
        workCenterId: 'WC-001',
        status: 'open',
        startDate: fmt(day(5)),
        endDate: fmt(day(12)),
      },
    },
    {
      docId: 'WO-004',
      docType: 'workOrder',
      data: {
        name: 'Fixture Run A',
        workCenterId: 'WC-002',
        status: 'complete',
        startDate: fmt(day(-5)),
        endDate: fmt(day(-3)),
      },
    },
    {
      docId: 'WO-005',
      docType: 'workOrder',
      data: {
        name: 'Fixture Run B',
        workCenterId: 'WC-002',
        status: 'blocked',
        startDate: fmt(day(1)),
        endDate: fmt(day(4)),
      },
    },
    {
      docId: 'WO-006',
      docType: 'workOrder',
      data: {
        name: 'Final Assy - Order 50',
        workCenterId: 'WC-003',
        status: 'in-progress',
        startDate: fmt(day(-1)),
        endDate: fmt(day(3)),
      },
    },
    {
      docId: 'WO-007',
      docType: 'workOrder',
      data: {
        name: 'QC Inspection Batch 20',
        workCenterId: 'WC-004',
        status: 'open',
        startDate: fmt(day(4)),
        endDate: fmt(day(6)),
      },
    },
    {
      docId: 'WO-008',
      docType: 'workOrder',
      data: {
        name: 'Pack & Ship Run 1',
        workCenterId: 'WC-005',
        status: 'open',
        startDate: fmt(day(7)),
        endDate: fmt(day(10)),
      },
    },
  ];
}

export function getInitialWorkOrders(): WorkOrderDocument[] {
  return getSampleWorkOrders();
}
