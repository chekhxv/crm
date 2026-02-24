import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface GroupTypeDto { id: string; name: string }

@Injectable({ providedIn: 'root' })
export class GroupTypesService {
  constructor(private http: HttpClient) {}
  getAll(): Observable<GroupTypeDto[]> {
    return this.http.get<GroupTypeDto[]>('/api/v1/group_types')
  }
}
