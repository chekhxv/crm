import { Component, EventEmitter, OnDestroy, OnInit, inject } from '@angular/core'
import { ReplaySubject, takeUntil } from 'rxjs'
import { HttpService } from '../../../services/http.service'
import { Router } from '@angular/router'
import { Group, GroupType } from '../../../types'
import { MatDialog } from '@angular/material/dialog'
import { FormControl } from '@angular/forms'
import { DynamicFieldsTableComponent, HeaderMenuInterface } from '../../../components/dynamic-fields-table/dynamic-fields-table.component'
import { MatTabsModule } from '@angular/material/tabs'
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component'
import { PermissionService } from '../../../services/permission.service'

@Component({
  selector: 'app-groups-list',
  standalone: true,
  imports: [DynamicFieldsTableComponent, MatTabsModule],
  templateUrl: './groups-list.component.html',
  styleUrl: './groups-list.component.css'
})
export class GroupsListComponent implements OnInit, OnDestroy {
  currentGroupId: string
  selected = new FormControl(0)
  items: Group[] = []
  types: GroupType[] = []

  readonly dialog = inject(MatDialog)
  private readonly perm = inject(PermissionService)
  tableUpdater = new EventEmitter<boolean>()
  private destroyed$ = new ReplaySubject<boolean>(1)

  manageMenu = [
    { icon: 'edit', text: 'Редактировать', func: 'editGroup' },
    { icon: 'delete', text: 'Удалить', func: 'deleteGroup' }
  ]

  get headerMenu(): HeaderMenuInterface {
    return [
      {
        name: 'Форма',
        grey: true,
        actions: [
          { text: 'Создать группу', icon: 'add', callback: () => this.createGroup() },
          { text: 'Создать тип группы', icon: 'group_add', callback: () => this.createGroupType() }
        ]
      },
      {
        name: 'Документы',
        actions: [
          { text: 'Список шаблонов', callback: () => alert('not implemented') },
          { text: 'Добавить новый шаблон', callback: () => alert('not implemented') }
        ]
      }
    ]
  }

  constructor(private http: HttpService, private router: Router) { }

  ngOnInit() { this.loadTypes() }

  loadTypes() {
    this.http.fetch('group_types').pipe(takeUntil(this.destroyed$)).subscribe(r => {
      this.types = r
      if (this.types.length) this.changeTab(0)
    })
  }

  childFunction(e: any) {
    if (e.type === 'editGroup') this.openGroup(e.data.id)
    if (e.type === 'deleteGroup') this.deleteGroup(e.data)
    if (e.type === 'createGroup') this.createGroup()
    if (e.type === 'createGroupType') this.createGroupType()
  }

  changeTab(i: number) { this.currentGroupId = this.types[i].id }

  createGroupType() {
    if (!this.perm.canCreateGroupType()) return
    this.router.navigate(['settings', 'lists', 'group_types'])
  }

  createGroup() {
    if (!this.perm.canCreateGroupOfType(this.currentGroupId)) return
    this.http
      .create('groups', { type_id: this.currentGroupId, name: 'Новая группа' })
      .pipe(takeUntil(this.destroyed$))
      .subscribe((g: Group) => this.openGroup(g.id))
  }

  openGroup(id: string) { this.router.navigate(['groups', id]) }

  deleteGroup(g: Group) {
    const ref = this.dialog.open(ConditionDialogComponent, {
      data: { title: 'Удаление группы', body: `Удалить ${g.name ?? 'группу'}?`, accept: 'Удалить' }
    })
    ref.afterClosed().pipe(takeUntil(this.destroyed$)).subscribe(ok => {
      if (ok && this.perm.canDeleteGroupOfType(this.currentGroupId)) {
        this.http.delete('groups', g.id).pipe(takeUntil(this.destroyed$)).subscribe(() => this.tableUpdater.emit(true))
      }
    })
  }

  ngOnDestroy() { this.destroyed$.next(true); this.destroyed$.complete() }
}