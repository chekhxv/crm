import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin, of, map, switchMap, Observable } from 'rxjs';
import { HttpService } from '../../../services/http.service';

type GroupDTO = { id: string; type_id: string; name?: string; data?: any; is_draft?: boolean };
type LinkDTO = { person_id: string; group_id: string; data: Record<string, any> };
type GroupTypeDTO = { id: string; name: string };
type PersonGroupFieldDTO = { id: string; name: string; list_id?: string };
type OptionDTO = { id: string; name: string };
type RoleMeta = { fieldId?: string; options?: Map<string, string> };

@Component({
  standalone: true,
  selector: 'app-person-groups',
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule],
  templateUrl: './person-groups.component.html',
  styleUrl: './person-groups.component.css'
})
export class PersonGroupsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpService);
  private router = inject(Router);

  private roleMetaCache = new Map<string, RoleMeta>();
  private readonly roleFieldName = 'Роль';

  personId!: string;
  cols = ['name', 'type', 'role', 'actions'] as const;
  rows: Array<{
    groupId: string;
    groupName: string;
    groupTypeId: string;
    groupTypeName?: string;
    roleLabel?: string;
  }> = [];

  ngOnInit() {
    this.personId = this.route.snapshot.paramMap.get('id')!;
    this.http.fetch('person_group_links', { person_id: this.personId }).pipe(
      switchMap((links: LinkDTO[]) => {
        const groupIds = [...new Set(links.map(l => l.group_id))];
        const linkByGroup = new Map(links.map(l => [l.group_id, l]));
        return forkJoin({
          groups: forkJoin(groupIds.map(id => this.http.fetchById('groups', id))) as unknown as Observable<GroupDTO[]>,
          groupTypes: this.http.fetch('group_types') as unknown as Observable<GroupTypeDTO[]>,
          linkByGroup: of(linkByGroup)
        });
      }),
      switchMap(({ groups, groupTypes, linkByGroup }: { groups: GroupDTO[]; groupTypes: GroupTypeDTO[]; linkByGroup: Map<string, LinkDTO>; }) => {
        const typeMap = new Map(groupTypes.map(gt => [gt.id, gt.name]));
        const rows$ = forkJoin(
          groups.map(g =>
            this.resolveRoleLabel(g.type_id, linkByGroup.get(g.id)?.data).pipe(
              map(roleLabel => ({
                groupId: g.id,
                groupName: (g as any).name ?? '—',
                groupTypeId: g.type_id,
                groupTypeName: typeMap.get(g.type_id),
                roleLabel
              }))
            )
          )
        );
        return rows$;
      })
    ).subscribe(rows => this.rows = rows);
  }

  back() { this.router.navigate(['/persons', this.personId]); }
  openGroup(id: string) { this.router.navigate(['/groups', id]); }

  private loadRoleMeta(typeId: string): Observable<RoleMeta> {
    const cached = this.roleMetaCache.get(typeId);
    if (cached) return of(cached);
    return (this.http.fetch('person_group_fields', { group_type_id: typeId }) as unknown as Observable<PersonGroupFieldDTO[]>).pipe(
      switchMap((fields: PersonGroupFieldDTO[]) => {
        const roleField = fields.find(f => f.name === this.roleFieldName);
        const meta: RoleMeta = { fieldId: roleField?.id };
        if (!roleField?.list_id) {
          this.roleMetaCache.set(typeId, meta);
          return of(meta);
        }
        return (this.http.fetch('options', { list_id: roleField.list_id }) as unknown as Observable<OptionDTO[]>).pipe(
          map((opts: OptionDTO[]) => {
            meta.options = new Map(opts.map(o => [o.id, o.name]));
            this.roleMetaCache.set(typeId, meta);
            return meta;
          })
        );
      })
    );
  }

  private resolveRoleLabel(typeId: string, linkData: any) {
    return this.loadRoleMeta(typeId).pipe(
      map((meta: RoleMeta) => {
        if (!meta.fieldId) return undefined;
        const raw = linkData?.[meta.fieldId];
        if (!raw) return undefined;
        if (meta.options) {
          if (Array.isArray(raw)) return raw.map((id: string) => meta.options!.get(id) ?? id).join(', ');
          return meta.options.get(raw) ?? String(raw);
        }
        return String(raw);
      })
    );
  }
}
