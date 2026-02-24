import { AfterViewInit, Component, OnDestroy, inject } from '@angular/core';
import { Activity } from '../../../types';
import { HttpService } from '../../../services/http.service';
import { MatButtonModule } from '@angular/material/button';
import { ReplaySubject, catchError, forkJoin, of, switchMap, takeUntil, map } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DatePipe, CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ActivityCardComponent } from '../../activities/activity-card/activity-card.component';

type ParticipationRow = { person_id: string; status_id?: string | null };

@Component({
  selector: 'app-person-activities',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatMenuModule,
    MatDatepickerModule,
    ActivityCardComponent,
    MatButtonModule
  ],
  providers: [DatePipe],
  templateUrl: './person-activities.component.html',
  styleUrl: './person-activities.component.css'
})
export class PersonActivitiesListComponent implements OnDestroy, AfterViewInit {
  private http = inject(HttpService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private datePipe = inject(DatePipe);

  personId!: string;

  activities: Activity[] = [];
  params: any = {};
  scanOffset = 0;
  readonly scanLimit = 25;
  isLoading = false;
  isExhausted = false;

  private destroyed$ = new ReplaySubject<boolean>(1);

  ngAfterViewInit() {
    this.personId = this.route.snapshot.paramMap.get('id')!;
    this.resetAndLoad();
  }

  private loadAllSequentially() {
    if (this.isLoading || this.isExhausted) return;
    this.fetchNextChunk()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        complete: () => {
          if (!this.isExhausted) {
            setTimeout(() => this.loadAllSequentially(), 0);
          }
        }
      });
  }

  resetAndLoad() {
    this.activities = [];
    this.scanOffset = 0;
    this.isExhausted = false;
    this.loadAllSequentially();
  }

  private fetchNextChunk() {
    if (this.isLoading || this.isExhausted) return of(null);
    this.isLoading = true;

    const query = {
      ...this.cleanQuery(this.params),
      limit: this.scanLimit,
      offset: this.scanOffset
    };

    return this.http.fetch('activities', query).pipe(
      catchError(() => of([])),
      switchMap((batch: Activity[]) => {
        this.scanOffset += this.scanLimit;

        if (!batch || batch.length === 0) {
          this.isExhausted = true;
          this.isLoading = false;
          return of(null);
        }

        const checks = batch.map(a =>
          this.http.fetch('participations', { activity_id: a.id }).pipe(
            catchError(() => of<ParticipationRow[]>([])),
            map(rows => (rows.some(r => r.person_id === this.personId) ? a : null))
          )
        );

        return forkJoin(checks).pipe(
          map((filtered: Array<Activity | null>) => {
            const add = filtered.filter(Boolean) as Activity[];
            this.activities = this.activities.concat(add);
            this.isLoading = false;
            return null;
          })
        );
      })
    );
  }

  private cleanQuery(o: Record<string, any>) {
    const out: any = {};
    for (const [k, v] of Object.entries(o)) {
      if (v == null) continue;
      if (v === '' || v === 'undefined' || v === 'null') continue;
      out[k] = v;
    }
    return out;
  }

  preApplyFilter(event: Event, id: string, type?: string) {
    const value = (event.target as HTMLInputElement).value;
    this.applyFilter(value, id, type);
  }

  applyFilter(value: any, key: string, type?: string) {
    if (type === 'date') value = this.datePipe.transform(value, 'yyyy-MM-dd');
    if (value == null || value === '') {
      delete this.params[key];
    } else {
      this.params[key] = value;
    }
    this.resetAndLoad();
  }

  backToPerson() { this.router.navigate(['/persons', this.personId]); }

  ngOnDestroy() { this.destroyed$.next(true); this.destroyed$.complete(); }
}
