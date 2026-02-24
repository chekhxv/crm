import { Component, OnInit, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { MatTableDataSource, MatTableModule } from '@angular/material/table'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { MatIconModule } from '@angular/material/icon'
import { MatInputModule } from '@angular/material/input'
import { MatButtonModule } from '@angular/material/button'
import { MatDialog, MatDialogModule } from '@angular/material/dialog'
import { forkJoin } from 'rxjs'
import { RolesService, RoleDto } from '../../../services/roles.service'
import { PersonSectionsService, PersonSectionDto } from '../../../services/person-sections.service'
import { GroupTypesService, GroupTypeDto } from '../../../services/group-types.service'
import { GroupSectionsService, GroupSectionDto } from '../../../services/group-sections.service'
import { PermissionService } from '../../../services/permission.service'
import { AuthService } from '../../../services/auth.service'
import { ConditionDialogComponent } from '../../../components/condition-dialog/condition-dialog.component'
import { MatSelectModule } from '@angular/material/select';

export interface Permission { R: boolean; W: boolean; D: boolean; M: boolean }
export interface FieldColumn { id: string; label: string; value: boolean }
export interface GroupTypeCol { id: string; name: string; value: boolean }

export interface MatrixRow {
  id: string;
  name: string;
  people: Permission;
  peopleFieldGroups: FieldColumn[];
  selectedPeopleFieldGroups: string[]; // новое поле
  groups: Permission;
  groupTypes: GroupTypeCol[];
  selectedGroupTypes: string[]; // новое поле
  groupFieldGroups: FieldColumn[];
  selectedGroupFieldGroups: string[]; // новое поле
  users: Permission;
}


@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatCheckboxModule,
    MatIconModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule,
    MatSelectModule
  ],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css']
})
export class RolesComponent implements OnInit {
  private readonly perm = inject(PermissionService)
  private readonly auth = inject(AuthService)
  private readonly dialog = inject(MatDialog)

  permKeys: (keyof Permission)[] = ['R', 'W', 'D', 'M']
  rows: MatrixRow[] = []
  dataSource = new MatTableDataSource<MatrixRow>()
  secondHeaderColumns: string[] = []
  private sections: PersonSectionDto[] = []
  private gTypes: GroupTypeDto[] = []
  private gSections: GroupSectionDto[] = []

  constructor(
    private roles: RolesService,
    private personSections: PersonSectionsService,
    private groupTypes: GroupTypesService,
    private groupSections: GroupSectionsService
  ) { }

  private nameTimers = new Map<MatrixRow, any>()

  ngOnInit(): void {
    this.perm.currentRoleId = this.auth.currentRoleId

    forkJoin({
      myRole: this.auth.fetchMyRole(),
      sections: this.personSections.getAll(),
      gtypes: this.groupTypes.getAll(),
      gsections: this.groupSections.getAll(),
      roles: this.roles.getAll()
    }).subscribe(({ myRole, sections, gtypes, gsections, roles }) => {
      this.perm.currentRoleId = myRole
      this.sections = sections
      this.gTypes = gtypes
      this.gSections = gsections
      this.rows = roles.map(r => this.mapRoleToRow(r))
      this.dataSource.data = this.rows
      this.buildSecondHeader()
      const self = this.rows.find(r => r.id === myRole)
      if (self) this.syncOwnPermissions(self)
    })
  }

  private mapAccess(arr: string[]): Permission {
    return {
      R: arr?.includes('R') ?? false,
      W: arr?.includes('W') ?? false,
      D: arr?.includes('D') ?? false,
      M: arr?.includes('M') ?? false
    }
  }

  private unmapAccess(p: Permission): string[] {
    return Object.keys(p).filter(k => p[k as keyof Permission]) as string[]
  }

  private mapRoleToRow(r: RoleDto): MatrixRow {
    return {
      id: r.id,
      name: r.name,
      people: this.mapAccess(r.person_access),
      peopleFieldGroups: this.sections.map(s => ({
        id: s.id,
        label: s.name,
        value: r.person_section_allow.includes(s.id)
      })),
      selectedPeopleFieldGroups: [...r.person_section_allow], // это добавлено
      groups: this.mapAccess(r.group_access),
      groupTypes: this.gTypes.map(t => ({
        id: t.id,
        name: t.name,
        value: r.group_type_allow.includes(t.id)
      })),
      selectedGroupTypes: [...r.group_type_allow], // это добавлено
      groupFieldGroups: this.gSections.map(s => ({
        id: s.id,
        label: s.name,
        value: r.group_section_allow.includes(s.id)
      })),
      selectedGroupFieldGroups: [...r.group_section_allow], // это добавлено
      users: this.mapAccess(r.user_access)
    };
  }


  private buildSecondHeader(): void {
    this.secondHeaderColumns = [
      'add', 'name',
      'p_R', 'p_W', 'p_D', 'p_M', 'pFG_select', 
      'g_R', 'g_W', 'g_D', 'g_M', 'gT_select', 'gFG_select', 
      'u_R', 'u_W', 'u_D', 'u_M'
    ];
  }


  get firstHeaderGroups() {
    return [
      { key: 'h_add', label: '', span: 1 },
      { key: 'h_name', label: '', span: 1 },
      { key: 'h_p', label: 'Люди', span: 4 },
      { key: 'h_pFG', label: 'Группы полей (Люди)', span: 1 },
      { key: 'h_g', label: 'Группы', span: 4 },
      { key: 'h_gT', label: 'Типы групп', span: 1 },
      { key: 'h_gFG', label: 'Группы полей (Группы)', span: 1 },
      { key: 'h_u', label: 'Пользователи', span: 4 }
    ];
  }

  firstHeaderColumnKeys = this.firstHeaderGroups.map(g => g.key)

  private safeUpdate(row: MatrixRow): void {
    if (!row.id) return
    this.roles.update(row.id, this.buildPayload(row)).subscribe(() => {
      if (row.id === this.perm.currentRoleId) this.syncOwnPermissions(row)
      localStorage.setItem('role-refresh', `${row.id}:${Date.now()}`)
    })
  }
  onAccessToggle(row: MatrixRow): void { this.safeUpdate(row) }
  onPersonSectionToggle(row: MatrixRow): void { this.safeUpdate(row) }
  onGroupTypeToggle(row: MatrixRow): void { this.safeUpdate(row) }
  onGroupSectionToggle(row: MatrixRow): void { this.safeUpdate(row) }

  onNameInput(row: MatrixRow): void {
    const t = this.nameTimers.get(row)
    if (t) clearTimeout(t)
    this.nameTimers.set(row, setTimeout(() => {
      this.nameTimers.delete(row)
      this.persistRow(row)
    }, 3000))
  }

  private persistRow(row: MatrixRow): void {
    if (row.id) {
      this.roles.update(row.id, this.buildPayload(row)).subscribe(() => this.syncOwnPermissions(row))
    } else {
      this.roles.create(this.buildPayload(row)).subscribe(res => {
        row.id = res.id
        this.roles.update(row.id, this.buildPayload(row)).subscribe(() => this.syncOwnPermissions(row))
      })
    }
  }

  addRow(): void {
    const row = this.blankRow()
    this.dataSource.data = [...this.dataSource.data, row]
  }

  private blankRow(): MatrixRow {
    return {
      id: '',
      name: '',
      people: { R: false, W: false, D: false, M: false },
      peopleFieldGroups: this.sections.map(s => ({ id: s.id, label: s.name, value: false })),
      selectedPeopleFieldGroups: [],
      groups: { R: false, W: false, D: false, M: false },
      groupTypes: this.gTypes.map(t => ({ id: t.id, name: t.name, value: false })),
      selectedGroupTypes: [],
      groupFieldGroups: this.gSections.map(s => ({ id: s.id, label: s.name, value: false })),
      selectedGroupFieldGroups: [],
      users: { R: false, W: false, D: false, M: false }
    };
  }

  deleteRow(idx: number): void {
    const row = this.dataSource.data[idx]
    if (!row) return
    const t = this.nameTimers.get(row)
    if (t) { clearTimeout(t); this.nameTimers.delete(row) }
    if (!row.id) {
      const copy = [...this.dataSource.data]
      copy.splice(idx, 1)
      this.dataSource.data = copy
      return
    }
    this.dialog.open(ConditionDialogComponent, {
      data: {
        title: 'Удаление роли',
        body: `Вы уверены, что хотите удалить «${row.name || 'роль'}»?`,
        accept: 'Удалить'
      }
    }).afterClosed().subscribe(ok => {
      if (!ok) return
      this.roles.remove(row.id).subscribe(() => {
        const copy = [...this.dataSource.data]
        copy.splice(idx, 1)
        this.dataSource.data = copy
      })
    })
  }

  private buildPayload(row: MatrixRow) {
    return {
      name: row.name,
      person: this.unmapAccess(row.people),
      group: this.unmapAccess(row.groups),
      user: this.unmapAccess(row.users),
      person_section_allow: row.peopleFieldGroups.filter(f => f.value).map(f => f.id),
      group_section_allow: row.groupFieldGroups.filter(f => f.value).map(f => f.id),
      group_type_allow: row.groupTypes.filter(t => t.value).map(t => t.id)
    }
  }

  private syncOwnPermissions(r: MatrixRow) {
    if (r.id !== this.perm.currentRoleId) return
    this.perm.setPersonAccess(this.unmapAccess(r.people) as any)
    r.peopleFieldGroups.forEach(f => this.perm.revokePersonSection(f.id))
    r.peopleFieldGroups.filter(f => f.value).forEach(f => this.perm.grantPersonSection(f.id))
    this.perm.setGroupAccess(this.unmapAccess(r.groups) as any)
    r.groupFieldGroups.forEach(f => this.perm.revokeGroupSection(f.id))
    r.groupFieldGroups.filter(f => f.value).forEach(f => this.perm.grantGroupSection(f.id))
  }

  onPersonSectionSelect(row: MatrixRow): void {
    row.peopleFieldGroups.forEach(fg => fg.value = row.selectedPeopleFieldGroups.includes(fg.id));
    this.safeUpdate(row);
  }

  onGroupTypeSelect(row: MatrixRow): void {
    row.groupTypes.forEach(gt => gt.value = row.selectedGroupTypes.includes(gt.id));
    this.safeUpdate(row);
  }

  onGroupFieldGroupSelect(row: MatrixRow): void {
    row.groupFieldGroups.forEach(fg => fg.value = row.selectedGroupFieldGroups.includes(fg.id));
    this.safeUpdate(row);
  }

}
