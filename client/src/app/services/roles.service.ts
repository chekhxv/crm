import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface RoleDto {
  id: string;
  name: string;
  person_access: string[];
  group_access: string[];
  user_access: string[];
  person_section_allow: string[];
  group_type_allow: string[];
  group_section_allow: string[];
}

const pgArray = (v: unknown): string[] =>
  !v ? [] : Array.isArray(v) ? v as string[] : String(v).replace(/^{|}$/g, '').split(',').filter(Boolean);

@Injectable({ providedIn: 'root' })
export class RolesService {
  constructor(private http: HttpClient) { }

  getAll(): Observable<RoleDto[]> {
    return this.http.get<any[]>('/api/v1/roles').pipe(
      map(rows => rows.map(r => ({
        id: r.id,
        name: r.name,
        person_access: pgArray(r.person_access),
        group_access: pgArray(r.group_access),
        user_access: pgArray(r.user_access),
        person_section_allow: pgArray(r.person_section_allow),
        group_type_allow: pgArray(r.group_type_allow),
        group_section_allow: pgArray(r.group_section_allow)
      })))
    );
  }

  get(id: string) {
    return this.http.get<any>(`/api/v1/roles/${id}`).pipe(
      map(r => ({
        id: r.id,
        name: r.name,
        person_access: pgArray(r.person_access),
        group_access: pgArray(r.group_access),
        user_access: pgArray(r.user_access),
        person_section_allow: pgArray(r.person_section_allow),
        group_type_allow: pgArray(r.group_type_allow),
        group_section_allow: pgArray(r.group_section_allow)
      }))
    )
  }


  update(id: string, body: unknown) { return this.http.put(`/api/v1/roles/${id}`, body); }
  create(body: unknown) { return this.http.post<{ id: string }>('/api/v1/roles', body); }
  remove(id: string) { return this.http.delete(`/api/v1/roles/${id}`); }
}
