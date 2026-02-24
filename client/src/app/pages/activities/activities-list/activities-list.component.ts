import { AfterViewInit, Component, EventEmitter, OnDestroy, ViewChild } from '@angular/core';
import { Activity, ResponseCount } from '../../../types';
import { ActivityCardComponent } from '../activity-card/activity-card.component';
import { HttpService } from '../../../services/http.service';
import { MatButtonModule } from '@angular/material/button';
import { ReplaySubject, catchError, forkJoin, map, merge, of, startWith, switchMap, takeUntil } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ActionSelect, ActionSelectInterface } from '../../../components/action-select/action-select';

@Component({
  selector: 'app-activities-list',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatMenuModule,
    MatPaginatorModule,
    MatDatepickerModule,
    ActivityCardComponent,
    MatButtonModule,
    ActionSelect,
  ],
  providers: [DatePipe],
  templateUrl: './activities-list.component.html',
  styleUrl: './activities-list.component.css'
})
export class ActivitiesListComponent implements OnDestroy, AfterViewInit {

  activities: Activity[] = [];
  params: any = {
    limit: 10,
    offset: 0,
    parent_id: null
  }
  loadTrigger = new EventEmitter(false)
  resultsLength = 0;
  isLoadingResults = true;

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(private router: Router, private http: HttpService, private datePipe: DatePipe) { }

  ngAfterViewInit() {

    merge(this.paginator.page, this.loadTrigger)
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;

          this.params.limit = this.paginator.pageSize
          this.params.offset = this.params.limit * this.paginator.pageIndex

          return forkJoin({
            activities: this.http.fetch('activities', this.params)
              .pipe(catchError(() => of([]))),
            count: this.http.fetch('activities/count', this.params)
              .pipe(catchError(() => of(null))),
          })
        }),
        map(result => {
          this.isLoadingResults = false;
          return result;
        }),
      )
      .pipe(takeUntil(this.destroyed$))
      .subscribe((data: any) => {
        this.activities = data.activities
        this.resultsLength = data?.count?.count
      });
  }

  preApplyFilter(event: Event, id: string, type?: string) {
    const filterValue = (event.target as HTMLInputElement).value;

    this.applyFilter(filterValue, id, type)
  }

  applyFilter(value: string | any, key: string, type?: string) {

    if (type == 'date') {
      value = this.datePipe.transform(value, 'yyyy-MM-dd') ?? null
    } else {
      value = value
    }

    if (!value) {
      delete this.params[key]
    } else {
      this.params[key] = value.trim().toLowerCase()
    }

    this.loadTrigger.emit();

  }

  createActivity() {
    let today = this.datePipe.transform(new Date(), 'yyyy-MM-dd')
    this.http.create('activities', {
      name: "Новое мероприятие",
      start_period: today,
      end_period: today
    })
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: Activity) => {
        this.router.navigate(['activities', result.id])
      })
  }

  deleteChild(id: string) {
    this.loadTrigger.emit();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  get documentActions(): ActionSelectInterface[] {
    return [
      { text: 'Список шаблонов', callback: () => alert('not implemented') },
      { text: 'Добавить новый шаблон', callback: () => alert('not implemented') }
    ]
  }

  get formActions(): ActionSelectInterface[] {
    return [
      { icon: 'add', text: 'Создать', callback: () => this.createActivity() }
    ]
  }

}
