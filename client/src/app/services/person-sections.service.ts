import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'

export interface PersonSectionDto {
  id: string
  row: number
  name: string
}

@Injectable({ providedIn: 'root' })
export class PersonSectionsService {
  constructor(private http: HttpClient) {}
  getAll(): Observable<PersonSectionDto[]> {
    return this.http.get<PersonSectionDto[]>('/api/v1/person_sections')
  }
}
