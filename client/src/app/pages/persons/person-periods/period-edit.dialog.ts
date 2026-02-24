// client/src/app/pages/persons/person-periods/period-edit.dialog.ts
import { Component, Inject, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { map, switchMap, of, Observable } from 'rxjs';

import { Period, PeriodField, PeriodType } from '../../../types';
import { PeriodsMockService } from './periods.mock.service';
import { FetchedFieldsParserPipe } from '../../../pipes/fetched-fields-parser.pipe';
import { DynamicFieldsFormComponent } from '../../../components/dynamic-fields-form/dynamic-fields-form.component';

type Scope = 'person'|'group'|'person_group';
type DialogData =
  | { mode: 'create'; scope: Scope; person_id?: string; group_id?: string }
  | { mode: 'edit';   scope: Scope; period: Period };

@Component({
  selector: 'app-period-edit-dialog',
  standalone: true,
  imports: [
    CommonModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatDatepickerModule, MatNativeDateModule, FormsModule, DynamicFieldsFormComponent
  ],
  template: `
  <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Новый период' : 'Редактирование периода' }}</h2>

  <div mat-dialog-content class="dialog-body">
    <div class="row">
      <mat-form-field>
        <mat-label>Тип периода</mat-label>
        <mat-select [(ngModel)]="typeId" (selectionChange)="onTypeChange()">
          <mat-option *ngFor="let t of types" [value]="t.id">{{ t.name }}</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Дата начала</mat-label>
        <input matInput [matDatepicker]="d1" [(ngModel)]="startDate">
        <mat-datepicker-toggle matIconSuffix [for]="d1"></mat-datepicker-toggle>
        <mat-datepicker #d1></mat-datepicker>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Дата окончания</mat-label>
        <input matInput [matDatepicker]="d2" [(ngModel)]="endDate">
        <mat-datepicker-toggle matIconSuffix [for]="d2"></mat-datepicker-toggle>
        <mat-datepicker #d2></mat-datepicker>
      </mat-form-field>
    </div>

    <app-dynamic-fields-form
      [item]="itemProxy"
      [fields]="structuredFields"
      [sections]="structuredSections"
      (onUpdate)="onFieldUpdate($event)">
    </app-dynamic-fields-form>
  </div>

  <div mat-dialog-actions align="end">
    <button mat-stroked-button (click)="close()">Отмена</button>
    <button mat-flat-button color="primary" (click)="save()" [disabled]="!typeId">Сохранить</button>
  </div>
  `,
  styles: [`
    .dialog-body { min-width: 720px; }
    .row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 12px; }
    mat-form-field { width: 100%; }
  `],
  providers: [FetchedFieldsParserPipe, DatePipe]
})
export class PeriodEditDialogComponent {
  private srv = inject(PeriodsMockService);
  private parser = inject(FetchedFieldsParserPipe);
  private datePipe = inject(DatePipe);

  types: PeriodType[] = [];
  fields: PeriodField[] = [];
  structuredFields: any[][] = [];
  structuredSections: any[] = [];

  typeId: string | null = null;
  startDate: Date | null = null;
  endDate: Date | null = null;

  itemProxy: any = { data: {} };

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private ref: MatDialogRef<PeriodEditDialogComponent>
  ) {
    const scope = data.mode === 'edit' ? this.detectScope(data.period) : data.scope;
    this.srv.getTypes(scope).pipe(
      map(t => this.types = t),
      switchMap(() => {
        if (data.mode === 'edit') {
          this.typeId = data.period.type_id;
          this.startDate = data.period.start_date ? new Date(data.period.start_date) : null;
          this.endDate = data.period.end_date ? new Date(data.period.end_date) : null;
          this.itemProxy = { data: { ...(data.period.data || {}) } };
        } else {
          this.typeId = this.types[0]?.id ?? null;
        }
        return this.updateFields$();
      })
    ).subscribe();
  }

  private detectScope(p: Period): Scope {
    if (p.person_id && p.group_id) return 'person_group';
    if (p.group_id) return 'group';
    return 'person';
  }

  private updateFields$(): Observable<void> {
    if (!this.typeId) {
      this.fields = [];
      this.structuredFields = [];
      this.structuredSections = [];
      return of(void 0);
    }
    return this.srv.getFields(this.typeId).pipe(
      map(fs => {
        this.fields = fs;
        this.structuredFields = this.parser.transform(fs.filter(f => !f.section_id));
        this.structuredSections = [];
      })
    );
  }

  onTypeChange() { this.updateFields$().subscribe(); }
  onFieldUpdate(e: { id: string; value: any }) { this.itemProxy.data[e.id] = e.value; }

  save() {
    const start = this.startDate ? this.datePipe.transform(this.startDate, 'yyyy-MM-dd') : null;
    const end   = this.endDate   ? this.datePipe.transform(this.endDate,   'yyyy-MM-dd') : null;

    const base = {
      type_id: this.typeId!,
      start_date: start,
      end_date: end,
      data: { ...this.itemProxy.data }
    };

    if (this.data.mode === 'edit') {
      this.ref.close({ mode: 'edit', id: this.data.period.id, patch: base });
      return;
    }

    const payload: any = { ...base };
    if (this.data.scope === 'person')       payload.person_id = (this.data as any).person_id;
    if (this.data.scope === 'group')        payload.group_id  = (this.data as any).group_id;
    if (this.data.scope === 'person_group') {
      payload.person_id = (this.data as any).person_id;
      payload.group_id  = (this.data as any).group_id;
    }
    this.ref.close({ mode: 'create', payload });
  }

  close() { this.ref.close(); }
}
