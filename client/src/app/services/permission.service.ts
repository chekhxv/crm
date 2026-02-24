import { Injectable } from '@angular/core'
import { firstValueFrom } from 'rxjs'
import { RolesService } from './roles.service'

export type AccessFlag = 'R' | 'W' | 'D' | 'M'

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private static readonly S_ACC = 'perm_person_access'
  private static readonly S_SECT = 'perm_person_sections'
  private static readonly S_GACC = 'perm_group_access'
  private static readonly S_GSECT = 'perm_group_sections'
  private static readonly S_GTYPE = 'perm_group_types'
  private static readonly S_UACC = 'perm_user_access';

  constructor(private roles: RolesService) {
    this.userAccess = new Set<AccessFlag>(JSON.parse(localStorage.getItem(PermissionService.S_UACC) ?? '[]'));
    window.addEventListener('storage', e => {
      if (e.key !== 'role-refresh' || !e.newValue) return
      const [id] = e.newValue.split(':')
      if (id === this.currentRoleId) this.refresh(id)
    })
  }

  currentRoleId: string | null = null
  private currentRoleName = ''

  private personAccess = new Set<AccessFlag>(JSON.parse(localStorage.getItem(PermissionService.S_ACC) ?? '[]'))
  private personSections = new Set<string>(JSON.parse(localStorage.getItem(PermissionService.S_SECT) ?? '[]'))
  private groupAccess = new Set<AccessFlag>(JSON.parse(localStorage.getItem(PermissionService.S_GACC) ?? '[]'))
  private groupSections = new Set<string>(JSON.parse(localStorage.getItem(PermissionService.S_GSECT) ?? '[]'))
  private groupTypes = new Set<string>(JSON.parse(localStorage.getItem(PermissionService.S_GTYPE) ?? '[]'))
  private userAccess = new Set<AccessFlag>()

  async refresh(id: string | null): Promise<void> {
    if (!id) return
    const r = await firstValueFrom(this.roles.get(id))
    this.currentRoleId = r.id
    this.currentRoleName = r.name
    this.setPersonAccess(r.person_access as AccessFlag[])
    this.personSections = new Set(r.person_section_allow)
    this.setGroupAccess(r.group_access as AccessFlag[])
    this.groupSections = new Set(r.group_section_allow)
    this.groupTypes = new Set(r.group_type_allow)
    this.setUserAccess(r.user_access as AccessFlag[])
    localStorage.setItem(PermissionService.S_SECT, JSON.stringify([...this.personSections]))
    localStorage.setItem(PermissionService.S_GSECT, JSON.stringify([...this.groupSections]))
    localStorage.setItem(PermissionService.S_GTYPE, JSON.stringify([...this.groupTypes]))
  }

  isSysAdmin() { return this.currentRoleName === 'Системный администратор' }

  setPersonAccess(a: AccessFlag[]) { this.personAccess = new Set(a); localStorage.setItem(PermissionService.S_ACC, JSON.stringify([...this.personAccess])) }
  hasPerson(...f: AccessFlag[]) { return f.some(x => this.personAccess.has(x)) }
  canReadPersons() { return this.hasPerson('R', 'W', 'D') }
  canWritePersons() { return this.hasPerson('W') }
  canDeletePersons() { return this.hasPerson('D') }
  canManagePersonForms() { return this.hasPerson('M') }
  canEditPersonSection(id?: string | null) {
    return this.canWritePersons()
      && (this.personSections.size === 0 || (id ? this.personSections.has(id) : true))
  }
  grantPersonSection(id: string) { this.personSections.add(id); localStorage.setItem(PermissionService.S_SECT, JSON.stringify([...this.personSections])) }
  revokePersonSection(id: string) { this.personSections.delete(id); localStorage.setItem(PermissionService.S_SECT, JSON.stringify([...this.personSections])) }

  setGroupAccess(a: AccessFlag[]) { this.groupAccess = new Set(a); localStorage.setItem(PermissionService.S_GACC, JSON.stringify([...this.groupAccess])) }
  hasGroup(...f: AccessFlag[]) { return f.some(x => this.groupAccess.has(x)) }
  canReadGroups() { return this.hasGroup('R', 'W', 'D') }
  canWriteGroups() { return this.hasGroup('W') }
  canDeleteGroups() { return this.hasGroup('D') }
  canManageGroupForms() { return this.hasGroup('M') }

  private allTypesAllowed() { return this.groupTypes.size === 0 }
  isTypeAllowed(id?: string | null) { return this.allTypesAllowed() || (id ? this.groupTypes.has(id) : true) }

  canWriteGroupOfType(t: string) { return this.canWriteGroups() && this.isTypeAllowed(t) }
  canCreateGroupOfType = this.canWriteGroupOfType.bind(this)
  canEditGroupOfType = this.canWriteGroupOfType.bind(this)
  canDeleteGroupOfType(t: string) { return this.canDeleteGroups() && this.isTypeAllowed(t) }

  canCreateGroup() { return this.canWriteGroups() }
  canDeleteGroup() { return this.canDeleteGroups() }

  canCreateGroupType() { return this.canWriteGroups() }
  canEditGroupType(id: string) { return this.canWriteGroups() && this.isTypeAllowed(id) }
  canDeleteGroupType(id: string) { return this.canDeleteGroups() && this.isTypeAllowed(id) }
  canManageThisGroupType(id: string) { return this.canManageGroupForms() && this.isTypeAllowed(id) }

  canEditGroupSection(id?: string | null) {
    return this.canWriteGroups()
      && (this.groupSections.size === 0 || (id ? this.groupSections.has(id) : true))
  }
  grantGroupSection(id: string) { this.groupSections.add(id); localStorage.setItem(PermissionService.S_GSECT, JSON.stringify([...this.groupSections])) }
  revokeGroupSection(id: string) { this.groupSections.delete(id); localStorage.setItem(PermissionService.S_GSECT, JSON.stringify([...this.groupSections])) }

  grantGroupType(id: string) { this.groupTypes.add(id); localStorage.setItem(PermissionService.S_GTYPE, JSON.stringify([...this.groupTypes])) }
  revokeGroupType(id: string) { this.groupTypes.delete(id); localStorage.setItem(PermissionService.S_GTYPE, JSON.stringify([...this.groupTypes])) }

  setUserAccess(a: AccessFlag[]) {
    this.userAccess = new Set(a);
    localStorage.setItem(PermissionService.S_UACC, JSON.stringify([...this.userAccess]));
  }

  hasUser(...f: AccessFlag[]) { return f.some(x => this.userAccess.has(x)) }
  canReadUsers() { return this.hasUser('R', 'W', 'D') }
  canWriteUsers() { return this.hasUser('W') }
  canDeleteUsers() { return this.hasUser('D') }
  canManageUserForms() { return this.hasUser('M') }

  canEditInsideType(t: string) { return this.canWriteGroupOfType(t) }

  canAccessRoleConstructor(): boolean { return this.hasUser('M') }
}
