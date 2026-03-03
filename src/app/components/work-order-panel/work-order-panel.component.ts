import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { WorkOrderDocument } from '../../models/work-order.model';
import { WorkOrderStatus, WORK_ORDER_STATUS_LABELS } from '../../models/work-order.model';
import { TimelineDataService } from '../../services/timeline-data.service';

export type PanelMode = 'create' | 'edit';

@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './work-order-panel.component.html',
  styleUrls: ['./work-order-panel.component.scss'],
})
export class WorkOrderPanelComponent {
  @Input() mode!: PanelMode;
  @Input() workCenterId: string | null = null;
  @Input() initialStartDate: string | null = null;
  @Input() initialEndDate: string | null = null;
  @Input() editOrder: WorkOrderDocument | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  form: FormGroup;
  statusOptions: { value: WorkOrderStatus; label: string }[] = (
    Object.keys(WORK_ORDER_STATUS_LABELS) as WorkOrderStatus[]
  ).map((value) => ({ value, label: WORK_ORDER_STATUS_LABELS[value] }));
  overlapError = false;

  constructor(
    private fb: FormBuilder,
    private data: TimelineDataService
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      status: ['open' as WorkOrderStatus, Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    });
  }

  ngOnChanges(): void {
    if (this.mode === 'create') {
      const start = this.initialStartDate || this.todayISO();
      this.form.patchValue({
        name: '',
        status: 'open',
        startDate: start,
        endDate: this.initialEndDate || this.addDaysISO(start, 7),
      });
      this.overlapError = false;
    } else if (this.editOrder) {
      this.form.patchValue({
        name: this.editOrder.data.name,
        status: this.editOrder.data.status,
        startDate: this.editOrder.data.startDate,
        endDate: this.editOrder.data.endDate,
      });
      this.overlapError = false;
    }
  }

  private todayISO(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private addDaysISO(iso: string, days: number): string {
    const d = new Date(iso);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  get isCreate(): boolean {
    return this.mode === 'create';
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const startDate = this.form.get('startDate')?.value;
    const endDate = this.form.get('endDate')?.value;
    if (new Date(endDate) <= new Date(startDate)) {
      this.form.get('endDate')?.setErrors({ min: true });
      return;
    }

    const workCenterId = this.isCreate ? this.workCenterId! : this.editOrder!.data.workCenterId;
    const excludeDocId = this.isCreate ? undefined : this.editOrder!.docId;
    if (this.data.hasOverlap(workCenterId, startDate, endDate, excludeDocId)) {
      this.overlapError = true;
      return;
    }
    this.overlapError = false;

    if (this.isCreate) {
      const docId = this.data.generateDocId();
      this.data.addWorkOrder({
        docId,
        docType: 'workOrder',
        data: {
          name: this.form.get('name')?.value,
          workCenterId: this.workCenterId!,
          status: this.form.get('status')?.value,
          startDate,
          endDate,
        },
      });
    } else {
      this.data.updateWorkOrder(this.editOrder!.docId, {
        name: this.form.get('name')?.value,
        status: this.form.get('status')?.value,
        startDate,
        endDate,
      });
    }
    this.saved.emit();
    this.close.emit();
  }

  onCancel(): void {
    this.close.emit();
  }

  onBackdropClick(): void {
    this.close.emit();
  }
}
