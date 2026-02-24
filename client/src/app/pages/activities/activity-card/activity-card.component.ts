import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { Activity } from '../../../types';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { HttpService } from '../../../services/http.service';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
  selector: 'app-activity-card',
  imports: [MatCardModule, MatButtonModule, MatDividerModule, MatIconModule],
  templateUrl: './activity-card.component.html',
  styleUrl: './activity-card.component.css',
  providers: [DatePipe]
})
export class ActivityCardComponent implements OnInit, OnDestroy {

  @Input('activity') activity: Activity
  @Output('onDelete') onDelete: EventEmitter<string> = new EventEmitter()
  @Input('canDelete') canDelete = true
  isChildrenShow = false
  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  readonly dialog = inject(MatDialog);

  constructor(private datePipe: DatePipe, private httpService: HttpService, private router: Router) { }

  ngOnInit(): void {
    this.fetchChildren()
  }

  fetchChildren() {
    this.httpService.fetch('activities', { parent_id: this.activity.id })
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (activities: Activity[]) => {
          this.activity.children = activities
        }
      })
  }

  toggleChildren() {
    this.isChildrenShow = !this.isChildrenShow
  }

  getEventDate(event: Activity): string {
    if (!event.start_period && !event.end_period) return ""

    if (!event.start_period)
      return `${this.datePipe.transform(event.end_period, "dd.MM.yyyy")}`

    if (!event.end_period)
      return `${this.datePipe.transform(event.start_period, "dd.MM.yyyy")}`

    let start = `${this.datePipe.transform(event.start_period, "dd.MM.yyyy")}`
    let end = `${this.datePipe.transform(event.end_period, "dd.MM.yyyy")}`

    if (start == end)
      return start

    return `${start} - ${end}`
  }

  deleteActivity() {
    const dialogRef = this.dialog.open(ConditionDialogComponent, {
      data: {
        title: "Удаление мероприятия",
        body: `Вы уверены, что хотите удалить мероприятие "${this.activity.name}"?`,
        accept: "Удалить"
      }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: boolean) => {
        if (result) {
          this.httpService.delete('activities', this.activity.id)
            .pipe(takeUntil(this.destroyed$))
            .subscribe({
              next: (message: any) => {
                this.onDelete.emit(this.activity.id)
              }
            })
        }
      });
  }

  deleteChild(id: string) {
    if (this.activity.children && this.activity.children.length) {
      this.activity.children = this.activity.children.filter(item => item.id != id)
    }
  }

  openDetails() {
    this.router.navigate(['activities', this.activity.id])
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
