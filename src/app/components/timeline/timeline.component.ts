import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { TimelineDataService, TimelineZoom } from '../../services/timeline-data.service';
import { TimelineViewService, TimelineViewRange } from '../../services/timeline-view.service';
import { WorkCenterDocument } from '../../models/work-center.model';
import { WorkOrderDocument } from '../../models/work-order.model';
import { WorkOrderStatus } from '../../models/work-order.model';
import { WorkOrderPanelComponent, PanelMode } from '../work-order-panel/work-order-panel.component';

const ROW_HEIGHT_PX = 56;
const LABEL_WIDTH_PX = 220;
const MIN_BAR_WIDTH_PX = 112;

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule, FormsModule, WorkOrderPanelComponent],
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('timelineScroll') timelineScroll!: ElementRef<HTMLDivElement>;

  workCenters: WorkCenterDocument[] = [];
  workOrders: WorkOrderDocument[] = [];
  zoom: TimelineZoom = 'day';
  viewRange: TimelineViewRange | null = null;
  timelineWidthPx = 0;
  todayPositionPx = 0;
  rowHeightPx = ROW_HEIGHT_PX;
  labelWidthPx = LABEL_WIDTH_PX;
  timelineContentHeightPx = 0;
  /** Container width so timeline can fill the view (Day/Week/Month) */
  containerWidthPx = 0;
  zoomOptions: { value: TimelineZoom; label: string }[] = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];

  panelOpen = false;
  panelMode: PanelMode = 'create';
  panelWorkCenterId: string | null = null;
  panelStartDate: string | null = null;
  panelEndDate: string | null = null;
  panelEditOrder: WorkOrderDocument | null = null;

  menuOpenForDocId: string | null = null;

  private sub = new Subscription();

  constructor(
    public data: TimelineDataService,
    private view: TimelineViewService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.sub.add(this.data.workCenters$.subscribe((wc) => {
      this.workCenters = wc;
      this.timelineContentHeightPx = (1 + wc.length) * ROW_HEIGHT_PX;
    }));
    this.sub.add(this.data.workOrders$.subscribe((wo) => (this.workOrders = wo)));
    this.updateViewRange();
  }

  ngAfterViewInit(): void {
    this.measureContainerWidth();
    this.scrollToToday();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  setZoom(z: TimelineZoom): void {
    this.zoom = z;
    this.updateViewRange();
    setTimeout(() => this.measureContainerWidth(), 0);
  }

  private updateViewRange(): void {
    this.viewRange = this.view.getViewRange(this.zoom);
    if (this.viewRange) {
      this.timelineWidthPx = this.view.getTotalWidth(this.viewRange, this.zoom, this.containerWidthPx);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      this.todayPositionPx = this.view.dateToPosition(today, this.viewRange, this.zoom, this.timelineWidthPx);
    }
    this.timelineContentHeightPx = (1 + this.workCenters.length) * ROW_HEIGHT_PX;
  }

  private measureContainerWidth(): void {
    const el = this.timelineScroll?.nativeElement;
    if (el) {
      // Use a small buffer so content never overflows and triggers a horizontal scrollbar
      const w = Math.max(1, el.clientWidth - 2);
      if (w !== this.containerWidthPx) {
        this.containerWidthPx = w;
        this.updateViewRange();
        this.cdr.markForCheck();
      }
    }
  }

  private scrollToToday(): void {
    setTimeout(() => {
      const el = this.timelineScroll?.nativeElement;
      if (el && this.viewRange) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const pos = this.view.dateToPosition(today, this.viewRange, this.zoom, this.timelineWidthPx);
        el.scrollLeft = Math.max(0, pos - el.clientWidth / 2);
      }
    }, 100);
  }

  getOrdersForCenter(workCenterId: string): WorkOrderDocument[] {
    return this.data.getWorkOrdersByCenter(workCenterId);
  }

  getBarStyle(order: WorkOrderDocument): Record<string, string> {
    if (!this.viewRange) return {};
    const startPx = this.view.dateToPosition(new Date(order.data.startDate), this.viewRange, this.zoom, this.timelineWidthPx);
    const endPx = this.view.dateToPosition(new Date(order.data.endDate), this.viewRange, this.zoom, this.timelineWidthPx);
    const width = Math.max(MIN_BAR_WIDTH_PX, endPx - startPx);
    return {
      left: `${startPx}px`,
      width: `${width}px`,
    };
  }

  getStatusClass(status: WorkOrderStatus): string {
    return `status-${status}`;
  }

  getHeaderDates(): { label: string; leftPx: number }[] {
    if (!this.viewRange) return [];
    const out: { label: string; leftPx: number }[] = [];
    const colWidth = this.view.getColumnWidthPx(this.zoom);
    const start = new Date(this.viewRange.startDate);
    const end = new Date(this.viewRange.endDate);
    if (this.zoom === 'day') {
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        out.push({
          label: d.getDate().toString(),
          leftPx: this.view.dateToPosition(new Date(d), this.viewRange!, this.zoom, this.timelineWidthPx),
        });
      }
    } else if (this.zoom === 'week') {
      let w = new Date(start);
      while (w <= end) {
        out.push({
          label: `W${this.getWeekNumber(w)}`,
          leftPx: this.view.dateToPosition(w, this.viewRange!, this.zoom, this.timelineWidthPx),
        });
        w.setDate(w.getDate() + 7);
      }
    } else {
      let m = new Date(start.getFullYear(), start.getMonth(), 1);
      while (m <= end) {
        out.push({
          label: m.toLocaleString('default', { month: 'short', year: '2-digit' }),
          leftPx: this.view.dateToPosition(m, this.viewRange!, this.zoom, this.timelineWidthPx),
        });
        m.setMonth(m.getMonth() + 1);
      }
    }
    return out;
  }

  private getWeekNumber(d: Date): number {
    const first = new Date(d.getFullYear(), 0, 1);
    const days = Math.floor((d.getTime() - first.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + first.getDay() + 1) / 7);
  }

  /** Open create panel only on double-click on empty row area to avoid accidental opens */
  onTimelineDoubleClick(workCenterId: string, event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('.work-order-bar') || target.closest('.actions-menu') || target.closest('.menu-trigger')) return;
    if (!this.viewRange) return;
    this.closeMenu();
    const scrollEl = this.timelineScroll?.nativeElement;
    if (!scrollEl) return;
    const scrollRect = scrollEl.getBoundingClientRect();
    const x = event.clientX - scrollRect.left + scrollEl.scrollLeft;
    const clickedDate = this.view.positionToDate(x, this.viewRange, this.zoom, this.timelineWidthPx);
    const startISO = clickedDate.toISOString().slice(0, 10);
    const end = new Date(clickedDate);
    end.setDate(end.getDate() + 7);
    this.panelWorkCenterId = workCenterId;
    this.panelStartDate = startISO;
    this.panelEndDate = end.toISOString().slice(0, 10);
    this.panelEditOrder = null;
    this.panelMode = 'create';
    this.panelOpen = true;
  }

  /** Single click on row empty area: just close any open menu (no create) */
  onTimelineClick(_workCenterId: string, event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('.work-order-bar') || target.closest('.actions-menu') || target.closest('.menu-trigger')) return;
    this.closeMenu();
  }

  openEdit(order: WorkOrderDocument): void {
    this.menuOpenForDocId = null;
    this.panelEditOrder = order;
    this.panelMode = 'edit';
    this.panelWorkCenterId = order.data.workCenterId;
    this.panelStartDate = null;
    this.panelEndDate = null;
    this.panelOpen = true;
  }

  deleteOrder(order: WorkOrderDocument): void {
    this.menuOpenForDocId = null;
    this.data.deleteWorkOrder(order.docId);
  }

  toggleMenu(docId: string): void {
    this.menuOpenForDocId = this.menuOpenForDocId === docId ? null : docId;
  }

  closeMenu(): void {
    this.menuOpenForDocId = null;
  }

  closePanel(): void {
    this.panelOpen = false;
  }

  onPanelSaved(): void {
    this.panelOpen = false;
  }

  trackByDocId(_: number, item: { docId: string }): string {
    return item.docId;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (this.menuOpenForDocId && !target.closest('.work-order-bar') && !target.closest('.actions-menu')) {
      this.closeMenu();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.measureContainerWidth();
  }
}
