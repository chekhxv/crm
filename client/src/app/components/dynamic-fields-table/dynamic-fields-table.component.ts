import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, inject } from '@angular/core';
import { Field, Option } from '../../types';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { LoaderComponent } from '../loader/loader.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, catchError, forkJoin, map, merge, of, startWith, switchMap, takeUntil } from 'rxjs';
import { HttpService } from '../../services/http.service';
import { ActionSelectInterface, ActionSelect } from '../action-select/action-select';

export type HeaderMenuInterface = Array<{ name: string, actions: ActionSelectInterface[], grey?: boolean }>;

const PARAMS: any = {
  limit: 10,
  offset: 0
}

@Component({
  selector: 'app-dynamic-fields-table',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatPaginatorModule,
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    CdkDrag,
    CdkDropList,
    MatCheckboxModule,
    LoaderComponent,
    MatDatepickerModule,
    MatSelectModule,
    ActionSelect
],
  providers: [DatePipe],
  templateUrl: './dynamic-fields-table.component.html',
  styleUrl: './dynamic-fields-table.component.css'
})
export class DynamicFieldsTableComponent implements OnInit, AfterViewInit, OnDestroy {

  dynamicColumns: Field[] = []
  @Input('manageMenu') manageMenu: { icon: string, text: string, func: string }[] = []
  @Input('headerMenu') headerMenu: HeaderMenuInterface = []
  @Input('params') params: any = {}
  @Input('entityPage') entityPage: string
  @Input('countPage') countPage: string | null = null
  @Input('fieldsPage') fieldsPage: string
  @Input('dblClick') dblClick: string
  @Input('updater') updateData: EventEmitter<boolean>
  @Output('runFunction') runFunction: EventEmitter<{ type: string, data?: any }> = new EventEmitter()
  @Input('showHeader') showHeader = true

  resultsLength = 0;
  isLoadingResults = true;
  items: any[] = []
  loadTrigger = new EventEmitter(false)
  lists: any = {}
  readonly dialog = inject(MatDialog);

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  @ViewChild(MatPaginator) paginator: MatPaginator;

  constructor(
    private http: HttpService,
    private datePipe: DatePipe
  ) {

  }

  ngOnInit(): void {
    this.params = Object.assign(this.params, PARAMS)
    this.getFields()

    this.updateData
      .pipe(takeUntil(this.destroyed$))
      .subscribe(value => {
        if (value) this.loadTrigger.emit()
      })
  }

  ngAfterViewInit() {

    merge(this.paginator.page, this.loadTrigger)
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;

          this.params.limit = this.paginator.pageSize
          this.params.offset = this.params.limit * this.paginator.pageIndex

          return forkJoin({
            items: this.http.fetch(this.entityPage, this.params)
              .pipe(catchError(() => of([]))),
            count: this.countPage ? this.http.fetch(this.countPage, this.params)
              .pipe(catchError(() => of(null))) : of(null),
          })
        }),
        map(result => {
          this.isLoadingResults = false;
          return result;
        }),
      )
      .pipe(takeUntil(this.destroyed$))
      .subscribe((data: any) => {
        this.items = data.items
        this.resultsLength = data.count ? data.count.count : null
      });
  }

  getFields() {
    this.http.fetch(this.fieldsPage, this.params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result: Field[]) => {
        this.dynamicColumns = result

        let listsFields$: any = this.dynamicColumns.reduce((prev: any, curr) => {
          if (curr.type == 'list' && curr.list_id) {
            prev[curr.list_id] = this.http.fetch(`options`, { list_id: curr.list_id })
              .pipe(
                catchError(err => {
                  return of([]);
                })
              )
          }
          return prev
        }, {})

        forkJoin(listsFields$)
          .pipe(takeUntil(this.destroyed$))
          .subscribe({
            next: value => {
              if (value) {
                this.lists = value
              }
            },
            error: e => console.log(e)
          });
      })
  }

  preApplyFilter(event: Event, id: string, type?: string) {
    const filterValue = (event.target as HTMLInputElement).value;

    this.applyFilter(filterValue, id, type)
  }

  applyFilter(value: string | any, key: string, type?: string) {

    if (type == 'date') {
      value = this.datePipe.transform(value, 'yyyy-MM-dd') ?? null
    } else if (type == 'list') {
      value = value.join(',')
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

  get displayedColumns(): string[] {
    return this.dynamicColumns.map(item => item.id)
  }

  getOptions(id: any) {
    return this.lists && this.lists[id] ? this.lists[id] : []
  }

  getOptionNames(value: string | string[], list_id: string | null | undefined): string {
    if (!list_id || !this.lists[list_id]) return ''

    if (Array.isArray(value)) {
      return this.lists[list_id].reduce((prev: string, curr: Option) => {
        if (value.includes(curr.id)) {
          if (prev) prev += ', '
          prev += curr.name
        }
        return prev
      }, '')
    } else {
      return this.lists[list_id].find((opt: Option) => opt.id === value)?.name
    }
  }

  runFunc(type: string, item?: any) {
    this.runFunction.emit({ type, data: item })
  }

  dropColumns(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.dynamicColumns, event.previousIndex, event.currentIndex);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
