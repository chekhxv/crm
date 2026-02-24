import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { PeriodType } from '../../../types';

type Data = { mode: 'create' | 'edit'; type?: PeriodType };

@Component({
  selector: 'app-period-type-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Новый тип периода' : 'Редактирование типа периода' }}</h2>

    <div mat-dialog-content class="body">
      <mat-form-field>
        <mat-label>Название</mat-label>
        <input matInput [(ngModel)]="name" />
      </mat-form-field>

      <mat-form-field>
        <mat-label>Область</mat-label>
        <mat-select [(ngModel)]="scope">
          <mat-option value="person">Человек</mat-option>
          <mat-option value="group">Группа</mat-option>
          <mat-option value="person_group">Человек в группе</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    <div mat-dialog-actions align="end">
      <button mat-stroked-button (click)="close()">Отмена</button>
      <button mat-flat-button color="primary" [disabled]="!name || !scope" (click)="save()">Сохранить</button>
    </div>
  `,
  styles: [`
    .body { display:grid; grid-template-columns: 1fr; gap:12px; min-width: 420px; }
    mat-form-field { width:100%; }
  `]
})
export class PeriodTypeEditDialogComponent {
  name = '';
  scope: PeriodType['scope'] = 'person';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: Data,
    private ref: MatDialogRef<PeriodTypeEditDialogComponent>
  ) {
    this.name = data.type?.name ?? '';
    this.scope = data.type?.scope ?? 'person';
  }

  save() { this.ref.close({ name: this.name.trim(), scope: this.scope }); }
  close() { this.ref.close(); }
}
