import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface GroupSectionDto { id: string; row: number; name: string }

@Injectable({ providedIn: 'root' })
export class GroupSectionsService {
  constructor(private http: HttpClient) {}
  getAll(): Observable<GroupSectionDto[]> {
    return this.http.get<GroupSectionDto[]>('/api/v1/group_sections')
  }
}
