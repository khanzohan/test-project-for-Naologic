import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { TimelineZoom } from './timeline-data.service';

export interface TimelineViewRange {
  startDate: Date;
  endDate: Date;
  totalDays: number;
}

/**
 * Computes the visible date range centered on today based on zoom level.
 * Spec: ±2 weeks for Day, ±2 months for Week, ±6 months for Month
 */
@Injectable({
  providedIn: 'root',
})
export class TimelineViewService {
  getViewRange(zoom: TimelineZoom): TimelineViewRange {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let start: Date;
    let end: Date;
    if (zoom === 'day') {
      start = new Date(today);
      start.setDate(start.getDate() - 14);
      end = new Date(today);
      end.setDate(end.getDate() + 14);
    } else if (zoom === 'week') {
      start = new Date(today);
      start.setDate(start.getDate() - 60);
      end = new Date(today);
      end.setDate(end.getDate() + 60);
    } else {
      start = new Date(today);
      start.setMonth(start.getMonth() - 6);
      end = new Date(today);
      end.setMonth(end.getMonth() + 6);
    }
    const totalDays = Math.ceil((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    return { startDate: start, endDate: end, totalDays };
  }

  /**
   * Get column width in pixels for one unit (day/week/month) based on zoom
   */
  getColumnWidthPx(zoom: TimelineZoom): number {
    switch (zoom) {
      case 'day':
        return 48;
      case 'week':
        return 80;
      case 'month':
        return 120;
      default:
        return 48;
    }
  }

  /**
   * Convert a date to horizontal position (px) within the visible range.
   * If totalWidthPx is provided, use it (so timeline can fill container); otherwise use computed width.
   */
  dateToPosition(date: Date, range: TimelineViewRange, zoom: TimelineZoom, totalWidthPx?: number): number {
    const rangeStart = range.startDate.getTime();
    const rangeEnd = range.endDate.getTime();
    const t = date.getTime();
    if (t < rangeStart || t > rangeEnd) return -1;
    const pct = (t - rangeStart) / (rangeEnd - rangeStart);
    const totalWidth = totalWidthPx ?? this.getTotalWidth(range, zoom);
    return pct * totalWidth;
  }

  /**
   * Total width of timeline in px for the given range and zoom.
   * If fitWidthPx is provided, returns that so the timeline fits the container (no horizontal scroll).
   */
  getTotalWidth(range: TimelineViewRange, zoom: TimelineZoom, fitWidthPx?: number): number {
    if (fitWidthPx != null && fitWidthPx > 0) return fitWidthPx;
    const colWidth = this.getColumnWidthPx(zoom);
    if (zoom === 'day') return range.totalDays * colWidth;
    if (zoom === 'week') return Math.ceil(range.totalDays / 7) * colWidth;
    const months = (range.endDate.getFullYear() - range.startDate.getFullYear()) * 12 +
      (range.endDate.getMonth() - range.startDate.getMonth()) + 1;
    return Math.max(1, months) * colWidth;
  }

  /**
   * Get date from x position (px) in the timeline - for click-to-create.
   * If totalWidthPx is provided, use it for the scale.
   */
  positionToDate(xPx: number, range: TimelineViewRange, zoom: TimelineZoom, totalWidthPx?: number): Date {
    const totalWidth = totalWidthPx ?? this.getTotalWidth(range, zoom);
    const pct = Math.max(0, Math.min(1, xPx / totalWidth));
    const ms = range.startDate.getTime() + pct * (range.endDate.getTime() - range.startDate.getTime());
    return new Date(ms);
  }
}
