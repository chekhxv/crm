import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BehaviorSubject, ReplaySubject, combineLatest, map, switchMap, takeUntil } from 'rxjs';
import { Period, PeriodType } from '../../../types';
import { PeriodsMockService } from '../../persons/person-periods/periods.mock.service';
import { PeriodEditDialogComponent } from '../../persons/person-periods/period-edit.dialog';
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component';

@Component({
  selector: 'app-person-group-periods',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatIconModule, MatButtonModule, MatMenuModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule,
    MatDialogModule
  ],
  templateUrl: './person-group-periods.component.html',
  styleUrl: './person-group-periods.component.css',
  providers: [DatePipe]
})
export class PersonGroupPeriodsComponent implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private srv = inject(PeriodsMockService);
  private dialog = inject(MatDialog);
  private datePipe = inject(DatePipe);

  groupId = this.route.snapshot.paramMap.get('groupId')!;
  personId = this.route.snapshot.paramMap.get('personId')!;
  cols = ['type', 'dates', 'actions'] as const;

  types: PeriodType[] = [];
  rows: Period[] = [];

  typeFilter$ = new BehaviorSubject<string|undefined>(undefined);
  startFrom$ = new BehaviorSubject<string|undefined>(undefined);
  startTo$ = new BehaviorSubject<string|undefined>(undefined);
  endFrom$ = new BehaviorSubject<string|undefined>(undefined);
  endTo$ = new BehaviorSubject<string|undefined>(undefined);

  isLoading = true;
  private destroyed$ = new ReplaySubject<boolean>(1);

  constructor() {
    this.srv.getTypes('person_group').pipe(
      map(ts => this.types = ts),
      switchMap(() => combineLatest([this.typeFilter$, this.startFrom$, this.startTo$, this.endFrom$, this.endTo$])),
      switchMap(([type_id, sf, st, ef, et]) =>
        this.srv.listByPersonGroup(this.personId, this.groupId, { type_id, start_from: sf, start_to: st, end_from: ef, end_to: et })
      ),
      takeUntil(this.destroyed$)
    ).subscribe(list => {
      this.rows = list;
      this.isLoading = false;
    });
  }

  getTypeName(id: string) { return this.types.find(t => t.id === id)?.name ?? '—'; }
  toDateStr(d: string | Date | null) { return d ? this.datePipe.transform(typeof d === 'string' ? new Date(d) : d, 'dd.MM.yyyy')! : '—'; }

  setTypeFilter(v: string | null) { this.typeFilter$.next(v || undefined); }
  setStartFrom(d: Date | null) { this.startFrom$.next(d ? this.datePipe.transform(d, 'yyyy-MM-dd')! : undefined); }
  setStartTo(d: Date | null) { this.startTo$.next(d ? this.datePipe.transform(d, 'yyyy-MM-dd')! : undefined); }
  setEndFrom(d: Date | null) { this.endFrom$.next(d ? this.datePipe.transform(d, 'yyyy-MM-dd')! : undefined); }
  setEndTo(d: Date | null) { this.endTo$.next(d ? this.datePipe.transform(d, 'yyyy-MM-dd')! : undefined); }

  back() { this.router.navigate(['/groups', this.groupId, this.personId]); }

  create() {
    const ref = this.dialog.open(PeriodEditDialogComponent, {
      data: { mode: 'create', scope: 'person_group', group_id: this.groupId, person_id: this.personId },
      width: '920px', maxWidth: '95vw', panelClass: 'period-dialog', autoFocus: false
    });
    ref.afterClosed().subscribe(res => { if (res?.mode === 'create') this.srv.create(res.payload).subscribe(); });
  }

  edit(p: Period) {
    const ref = this.dialog.open(PeriodEditDialogComponent, {
      data: { mode: 'edit', scope: 'person_group', period: p },
      width: '920px', maxWidth: '95vw', panelClass: 'period-dialog', autoFocus: false
    });
    ref.afterClosed().subscribe(res => { if (res?.mode === 'edit') this.srv.update(res.id, res.patch).subscribe(); });
  }

  remove(p: Period) {
    const r = this.dialog.open(ConditionDialogComponent, {
      data: { title: 'Удаление периода', body: 'Удалить период?', accept: 'Удалить' }
    });
    r.afterClosed().subscribe(ok => { if (ok) this.srv.delete(p.id).subscribe(); });
  }

  ngOnDestroy() { this.destroyed$.next(true); this.destroyed$.complete(); }
}
