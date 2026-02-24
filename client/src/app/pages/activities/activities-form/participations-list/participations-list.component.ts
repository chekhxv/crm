import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';
import { MatPaginatorModule } from '@angular/material/paginator';
import { Field, Person, PersonField } from '../../../../types';
import { MatTableModule } from '@angular/material/table';
import { DatePipe } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { ConditionDialogComponent } from '../../../../components/condition-dialog/condition-dialog.component';
import { ReplaySubject, catchError, forkJoin, of, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { HttpService } from '../../../../services/http.service';
import { FindPersonDialogComponent } from '../../../../components/find-person-dialog/find-person-dialog.component';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-participations-list',
  standalone: true,
  imports: [
    DatePipe,
    MatTableModule,
    MatMenuModule,
    MatIconModule,
    MatSelectModule,
    MatButtonModule,
    MatPaginatorModule
  ],
  templateUrl: './participations-list.component.html',
  styleUrl: './participations-list.component.css'
})
export class ParticipationsListComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['manage', 'surname', 'name', 'patronymic', 'birthdate', 'status'];

  readonly dialog = inject(MatDialog);
  private readonly http = inject(HttpService);
  private readonly router = inject(Router);

  private destroyed$ = new ReplaySubject<boolean>(1);

  /** Текущий id мероприятия (фактически @Input) */
  private _activityId: string | null = null;

  @Input('activity_id')
  set activityId(id: string) {
    if (!id) return;
    if (id === this._activityId) return;         
    this._activityId = id;
    // если компонент уже инициализирован — перезагружаем данные
    if (this.initialized) {
      this.fetchData(id);
    }
  }
  get activityId(): string | null { return this._activityId; }

  private initialized = false;

  list: any[] = [];
  statuses: { id: string; name: string }[] = [];
  addForm: PersonField[] = [];

  ngOnInit(): void {
    this.initialized = true;
    if (this._activityId) {
      this.fetchData(this._activityId);
    }
  }

  private fetchData(id: string): void {
    this.list = [];
    this.statuses = [];
    this.addForm = [];

    const obs = {
      participations: this.http.fetch('participations', { activity_id: id }).pipe(
        catchError(() => of([]))
      ),
      statuses: this.http.fetch('participation_statuses', { activity_id: id }).pipe(
        catchError(() => of([]))
      ),
    };

    forkJoin(obs)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: ({ participations, statuses }) => {
          this.list = participations;
          this.statuses = statuses;
          this.addForm = [{
            id: 'status_id',
            name: 'Статус',
            type: 'list',
            is_required: true,
            options: this.statuses
          }];
        },
        error: err => {
          console.error(err?.error?.message || err?.message);
          this.router.navigate(['/activities']);
        }
      });
  }

  deletePerson(person: any) {
    if (!this._activityId) return;
    const dialogRef = this.dialog.open(ConditionDialogComponent, {
      data: {
        title: "Удаление человека",
        body: `Вы уверены, что хотите удалить участника ${person.name} ${person.surname}?`,
        accept: "Удалить"
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: boolean) => {
        if (result) {
          this.http.delete('participations', `${this._activityId}/${person.person_id}`)
            .pipe(takeUntil(this.destroyed$))
            .subscribe(() => {
              this.list = this.list.filter(p => p.person_id != person.person_id);
            });
        }
      });
  }

  addPerson() {
    if (!this._activityId) return;
    const dialogRef = this.dialog.open(FindPersonDialogComponent, {
      data: {
        title: "Поиск участника",
        accept: "Добавить",
        form: this.addForm
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: { person: Person; data: any } | undefined) => {
        if (!result) return;
        this.http.update(`participations`, `${this._activityId}/${result.person.id}`, { status_id: result.data.status_id })
          .pipe(takeUntil(this.destroyed$))
          .subscribe({
            next: _ => {
              const person: any = result.person;
              person.person_id = result.person.id;
              person.status_id = result.data.status_id;
              if (!this.list.find(item => item.person_id == person.person_id)) {
                this.list = [...this.list, person];
              }
            }
          });
      });
  }

  updateStatus(event: any, person_id: string) {
    if (!this._activityId) return;
    this.http.update(`participations`, `${this._activityId}/${person_id}`, { status_id: event.value })
      .pipe(takeUntil(this.destroyed$))
      .subscribe();
  }

  openPerson(id: string) {
    this.router.navigate(['persons', id]);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
