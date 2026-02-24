import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { PeriodType } from '../../../types';
import { PeriodsAdminMockService } from './periods-admin.mock.service';
import { PeriodTypeEditDialogComponent } from './period-type-edit.dialog';
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component';

@Component({
  selector: 'app-period-types-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDialogModule
  ],
  template: `
  <div class="header">
    <h2>Типы периодов</h2>
    <span class="spacer"></span>
    <button mat-stroked-button color="primary" (click)="create()">
      <mat-icon>add</mat-icon>&nbsp;Создать
    </button>
  </div>

  <div class="table-wrap">
    <table mat-table [dataSource]="rows" class="mat-elevation-z0">
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef>Название</th>
        <td mat-cell *matCellDef="let r">{{ r.name }}</td>
      </ng-container>

      <ng-container matColumnDef="scope">
        <th mat-header-cell *matHeaderCellDef>Область</th>
        <td mat-cell *matCellDef="let r">{{ scopeRu(r.scope) }}</td>
      </ng-container>

      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef></th>
        <td mat-cell *matCellDef="let r">
          <button mat-icon-button (click)="edit(r)"><mat-icon>edit</mat-icon></button>
          <button mat-icon-button (click)="openFormBuilder(r)"><mat-icon>view_module</mat-icon></button>
          <button mat-icon-button (click)="remove(r)"><mat-icon>delete</mat-icon></button>
        </td>
      </ng-container>

      <tr mat-header-row *matHeaderRowDef="cols"></tr>
      <tr mat-row *matRowDef="let row; columns: cols;"></tr>
    </table>

    <div class="empty" *ngIf="rows.length === 0">Типов пока нет</div>
  </div>
  `,
  styles: [`
    .header { display:flex; align-items:center; gap:12px; margin-bottom:12px; }
    .spacer { flex: 1; }
    .table-wrap { background:#fff; border-radius:8px; overflow:hidden; }
    table { width:100%; }
    th, td { padding: 8px 12px; }
    .empty { padding:16px; color:#666; }
  `]
})
export class PeriodTypesListComponent implements OnDestroy {
  private dialog = inject(MatDialog);
  private router = inject(Router);
  private srv = inject(PeriodsAdminMockService);

  rows: PeriodType[] = [];
  cols = ['name','scope','actions'] as const;

  private destroyed$ = new ReplaySubject<boolean>(1);

  constructor() {
    this.srv.list().pipe(takeUntil(this.destroyed$)).subscribe(list => {
      this.rows = list;
    });
  }

  scopeRu(s: PeriodType['scope']) {
    return s === 'person' ? 'Человек' : s === 'group' ? 'Группа' : 'Человек в группе';
    }

  create() {
    const ref = this.dialog.open(PeriodTypeEditDialogComponent, {
      data: { mode:'create' },
      width: '520px',
      autoFocus: false
    });
    ref.afterClosed().subscribe(res => {
      if (!res) return;
      this.srv.create({ name: res.name, scope: res.scope }).subscribe();
    });
  }

  edit(r: PeriodType) {
    const ref = this.dialog.open(PeriodTypeEditDialogComponent, {
      data: { mode:'edit', type: r },
      width: '520px',
      autoFocus: false
    });
    ref.afterClosed().subscribe(res => {
      if (!res) return;
      this.srv.update(r.id, { name: res.name, scope: res.scope }).subscribe();
    });
  }

  openFormBuilder(r: PeriodType) {
    this.router.navigate(['/settings/forms/period', r.id]);
  }

  remove(r: PeriodType) {
    const ref = this.dialog.open(ConditionDialogComponent, {
      data: {
        title: 'Удаление типа периода',
        body: `Удалить «${r.name}»?`,
        accept: 'Удалить'
      }
    });
    ref.afterClosed().subscribe(ok => {
      if (ok) this.srv.delete(r.id).subscribe();
    });
  }

  ngOnDestroy() { this.destroyed$.next(true); this.destroyed$.complete(); }
}
