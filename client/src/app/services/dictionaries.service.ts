import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface DictItem { id: string; name: string }

@Injectable({ providedIn: 'root' })
export class DictionariesService {
  constructor(private http: HttpClient) {}
  personSections(): Observable<DictItem[]> {
    return this.http.get<DictItem[]>('/api/v1/person-sections')
  }
}
