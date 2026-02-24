import { Component, EventEmitter, OnDestroy, OnInit, inject } from '@angular/core'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'
import { MatMenuModule } from '@angular/material/menu'
import { MatTabsModule, MatTabChangeEvent } from '@angular/material/tabs'
import { HttpService } from '../../../services/http.service'
import { ActivatedRoute, Router } from '@angular/router'
import { FetchedFieldsParserPipe } from '../../../pipes/fetched-fields-parser.pipe'
import { ReplaySubject, catchError, forkJoin, of, takeUntil } from 'rxjs'
import { MatDialog } from '@angular/material/dialog'
import { DynamicFieldsFormComponent } from '../../../components/dynamic-fields-form/dynamic-fields-form.component'
import { DynamicFieldsTableComponent } from '../../../components/dynamic-fields-table/dynamic-fields-table.component'
import { MatButtonModule } from '@angular/material/button'
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component'
import { FindPersonDialogComponent } from '../../../components/find-person-dialog/find-person-dialog.component'
import { Person } from '../../../types'
import { PermissionService } from '../../../services/permission.service'
import { ActionSelect, ActionSelectInterface } from '../../../components/action-select/action-select'

@Component({
  selector: 'app-groups-form',
  standalone: true,
  imports: [
    DynamicFieldsFormComponent,
    MatTabsModule,
    MatCardModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    DynamicFieldsTableComponent,
    ActionSelect,
  ],
  templateUrl: './groups-form.component.html',
  styleUrl: './groups-form.component.css',
  providers: [FetchedFieldsParserPipe]
})
export class GroupsFormComponent implements OnInit, OnDestroy {
  id: string
  typeId: string
  group: any
  fields: any[] = []
  sections: any[] = []
  structuredFields: any[][] = []
  structuredSections: any = []

  manageMenu = [
    { icon: 'edit', text: 'Редактировать', func: 'edit' },
    { icon: 'delete', text: 'Удалить', func: 'delete' }
  ]

  tableUpdater = new EventEmitter<boolean>()
  readonly dialog = inject(MatDialog)
  private readonly perm = inject(PermissionService)
  private destroyed$ = new ReplaySubject<boolean>(1)

  constructor(
    private http: HttpService,
    private route: ActivatedRoute,
    private parser: FetchedFieldsParserPipe,
    private router: Router
  ) { }

  selectedTabIndex = 0
  private readonly tabMap = { info: 0, parts: 1 } as const

  ngOnInit() {
    this.route.paramMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe(p => {
        const id = p.get('id')
        if (!id) {
          this.router.navigate(['/groups'])
          return
        }
        this.id = id
        this.loadGroup()
      })

    this.route.queryParamMap
      .pipe(takeUntil(this.destroyed$))
      .subscribe(q => {
        const t = q.get('tab') as 'info' | 'parts' | null
        this.selectedTabIndex = this.tabMap[t ?? 'info']
      })
  }

  onTabChange(e: MatTabChangeEvent) {
    const tab = e.index === 1 ? 'parts' : 'info'
    this.router.navigate([], { relativeTo: this.route, queryParams: { tab }, queryParamsHandling: 'merge' })
  }

  loadGroup() {
    this.http.fetchById('groups', this.id).pipe(takeUntil(this.destroyed$)).subscribe(g => {
      this.typeId = g.type_id
      delete g.type_id
      this.group = g
      this.loadMeta()
    })
  }

  loadMeta() {
    const o = {
      fields: this.http.fetch('group_fields', { group_type_id: this.typeId }).pipe(catchError(() => of([]))),
      sections: this.http.fetch('group_sections').pipe(catchError(() => of([])))
    }
    forkJoin(o)
      .pipe(takeUntil(this.destroyed$))
      .subscribe(({ fields, sections }) => {

        this.fields = fields
        this.sections = sections

        const canInside = this.perm.canEditInsideType(this.typeId)
        this.structuredFields = this.parser.transform(
          fields
            .filter(f => !f.section_id)
            .map(f => ({
              ...f,
              disabled: !canInside
            }))
        )

        this.structuredSections = sections.reduce((acc, sec) => {
          const own = fields.filter(f => f.section_id === sec.id)
          if (!own.length) return acc
          sec.fields = this.parser.transform(
            own.map(f => ({
              ...f,
              disabled:
                !canInside ||                // тип не разрешён
                !this.perm.canEditGroupSection(sec.id)
            }))
          )
          acc.push(sec)
          return acc
        }, [] as any[])
      })
  }


  updateGroup(d: { id: string; value: any }) {
    if (!this.perm.canEditGroupOfType(this.typeId)) return
    const v = { ...this.group, ...this.group.data, [d.id]: d.value }
    delete v.data
    this.http.update('groups', this.id, v).pipe(takeUntil(this.destroyed$)).subscribe()
  }

  openSettingsForm() {
    if (!this.perm.canManageThisGroupType(this.typeId)) return;
    this.router.navigate(['/settings/forms/group', this.typeId]);
  }

  childFunction(e: any) {
    if (e.type === 'edit') this.router.navigate(['groups', this.id, e.data.person_id])
    if (e.type === 'delete') this.deleteParticipation(e.data)
  }

  addParticipation() {
    const ref = this.dialog.open(FindPersonDialogComponent, { data: { title: 'Поиск участника', accept: 'Добавить' } })
    ref.afterClosed().pipe(takeUntil(this.destroyed$)).subscribe((r: { person: Person }) => {
      if (!r) return
      this.http
        .create(`person_group_links/${r.person.id}/${this.id}`, {})
        .pipe(takeUntil(this.destroyed$))
        .subscribe(() => this.tableUpdater.emit(true))
    })
  }

  get canManageGroupForm(): boolean {
    return !!this.typeId && this.perm.canManageThisGroupType(this.typeId);
  }

  deleteParticipation(d: any) {
    const ref = this.dialog.open(ConditionDialogComponent, {
      data: { title: 'Удаление', body: `Удалить ${d.name} ${d.surname}?`, accept: 'Удалить' }
    })
    ref.afterClosed().pipe(takeUntil(this.destroyed$)).subscribe(ok => {
      if (ok) {
        this.http
          .delete('person_group_links', `${d.person_id}/${d.group_id}`)
          .pipe(takeUntil(this.destroyed$))
          .subscribe(() => this.tableUpdater.emit(true))
      }
    })
  }

  returnBack(): void { }

  ngOnDestroy() {
    this.destroyed$.next(true)
    this.destroyed$.complete()
  }

  openGroupPeriods() {
    this.router.navigate(['/groups', this.id, 'periods']);
  }

  get formActions(): ActionSelectInterface[] {
    const result: ActionSelectInterface[] = [
      { text: 'Добавить участника', callback: () => this.addParticipation(), icon: 'person_add_alt_1' },
    ]

    if (this.canManageGroupForm) {
      result.push({ text: 'Настроить форму', icon: 'settings', callback: () => this.openSettingsForm() })
    }

    return result
  }

  get documentActions(): ActionSelectInterface[] {
    return [
      { text: 'Список шаблонов', callback: () => alert('not implemented') },
      { text: 'Добавить новый шаблон', callback: () => alert('not implemented') }
    ]
  }
}
