import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { Observable, ReplaySubject, catchError, forkJoin, map, merge, of, startWith, switchMap, takeUntil } from 'rxjs';
import { Activity, Person } from '../../../types';
import { HttpService } from '../../../services/http.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { DatePipe } from '@angular/common';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete'
import { ParticipationsListComponent } from './participations-list/participations-list.component';
import { ActivityCardComponent } from '../activity-card/activity-card.component';
import { normalizeDate } from '../../../functions/date';
import { MatTabChangeEvent } from '@angular/material/tabs';   // +++
import { ActionSelect, ActionSelectInterface } from '../../../components/action-select/action-select';


@Component({
  selector: 'app-activities-form',
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatIconModule,
    MatTimepickerModule,
    MatAutocompleteModule,
    ActivityCardComponent,
    ParticipationsListComponent,
    ActionSelect,
  ],
  templateUrl: './activities-form.component.html',
  styleUrl: './activities-form.component.css'
})
export class ActivitiesFormComponent implements OnInit, AfterViewInit, OnDestroy {

  id: string;
  activity: Activity
  childrenActivities: Activity[] = []
  participations: Person[] = []
  form: FormGroup
  parents: Activity[] = []
  filteredOptions: Observable<string[]>

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  constructor(
    private http: HttpService,
    private route: ActivatedRoute,
    private router: Router) { }

  selectedTabIndex = 0;
  private readonly tabMap = { info: 0, parts: 1 } as const;
  ngOnInit(): void {
    this.form = new FormGroup({
      name: new FormControl(null, Validators.required),
      parent: new FormControl(null),
      parent_id: new FormControl(null),
      start_period: new FormControl(new Date(), Validators.required),
      end_period: new FormControl(new Date(), Validators.required),
      start_time: new FormControl(),
      end_time: new FormControl(),
    })

    this.form.get('start_period')?.valueChanges.subscribe(() => {
      this.toggleTime();
    });

    this.form.get('end_period')?.valueChanges.subscribe(() => {
      this.toggleTime();
    });

    this.route.paramMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: params => {
          let id = params.get('id')
          if (id) {
            this.id = id;
            this.loadData();
          } else {
            this.router.navigate(['/activities'])
          }
        }
      })
    this.route.queryParamMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe(qp => {
        const tab = qp.get('tab') as 'info' | 'parts' | null;
        this.selectedTabIndex = this.tabMap[tab ?? 'info'] ?? 0;
      });
  }

  ngAfterViewInit() {
    merge(this.form.controls['parent'].valueChanges)
      .pipe(
        startWith({}),
        switchMap(() => {
          let value = this.form.controls['parent'].value
          if (!value) this.updateParent()
          return this.http.fetch('activities', { limit: 20, name: value })
            .pipe(catchError(() => of([])))
        })
      )
      .pipe(takeUntil(this.destroyed$))
      .subscribe((data: any) => {
        this.parents = data
      });
  }

  onTabChange(evt: MatTabChangeEvent) {
    const tab = evt.index === 1 ? 'parts' : 'info';
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab },
      queryParamsHandling: 'merge',
    });
  }

  loadData() {
    this.http.fetchById('groups', this.id)
      .pipe(takeUntil(this.destroyed$))
    let obs = {
      data: this.http.fetchById('activities', this.id).pipe(
        catchError(err => {
          return of(null);
        })
      ),
      children: this.http.fetch('activities', { parent_id: this.id }).pipe(
        catchError(err => {
          return of([]);
        })
      )
    };
    forkJoin(obs)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ({ data, children }) => {
          this.activity = data
          this.childrenActivities = children

          this.form.patchValue(this.activity)

          // console.log('loadData', this.form.value)

          if (this.activity && this.activity.parent_id) {
            this.http.fetchById('activities', this.activity.parent_id)
              .pipe(takeUntil(this.destroyed$))
              .subscribe({
                next: value => {
                  if (value) {
                    this.form.patchValue({ parent: value.name })
                  }
                }
              })
          }
        },
        error: error => {
          console.log(error.error.message || error.message)
          this.router.navigate(['/activities'])
        }
      })
  }

  updateParent(activity?: Activity) {
    this.form.patchValue({ parent_id: activity ? activity.id : null })
    this.saveActivity()
  }

  timeSelected(value: Date | null, field: string) {
    let dateValue = this.form.get('start_period')?.value
    if (!dateValue) return

    let date = new Date(Date.UTC(dateValue))

    if (!value) {
      let textValue = this.form.get(field)?.value
      if (!textValue) {
        this.form.controls[field].setValue(null)
        this.saveActivity()
        return
      }
      value = new Date(Date.UTC(textValue))
    }

    value.setFullYear(date.getFullYear())
    value.setMonth(date.getMonth())
    value.setDate(date.getDate())

    this.form.controls[field].setValue(value)
    this.saveActivity()
  }

  toggleTime() {
    const startValue = this.form.get('start_period')?.value?.toString();
    const endValue = this.form.get('end_period')?.value?.toString();

    if (!startValue || !endValue || startValue !== endValue) {
      this.form.get('start_time')?.disable();
      this.form.get('end_time')?.disable();
      this.form.get('start_time')?.setValue(null)
      this.form.get('end_time')?.setValue(null)
    } else {
      this.form.get('start_time')?.enable();
      this.form.get('end_time')?.enable();
    }
  }

  saveActivity() {
    // console.log('saveActivity', this.form.value)
    if (this.form.invalid || this.form.disabled) return

    this.form.controls['start_period'].setValue(normalizeDate(this.form.controls['start_period'].value));
    this.form.controls['end_period'].setValue(normalizeDate(this.form.controls['end_period'].value));

    this.http.update('activities', this.id, this.form.value)
      .pipe(takeUntil(this.destroyed$))
      .subscribe()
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
}



