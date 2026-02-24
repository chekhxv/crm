import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

  constructor(private http: HttpClient) { }


  fetch(page: string, params: any = {}): Observable<any[]> {
    return this.http.get<any>(`/api/v1/${page}`, {
      params: new HttpParams({
        fromObject: params
      })
    })
  }

  fetchById(page: string, id: string): Observable<any> {
    return this.http.get<any>(`/api/v1/${page}/${id}`)
  }

  create(page: string, body: any): Observable<any> {
    return this.http.post<any>(`/api/v1/${page}`, body)
  }

  update(page: string, id: string, body: any): Observable<any> {
    return this.http.put<any>(`/api/v1/${page}/${id}`, body)
  }

  delete(page: string, id: string): Observable<any> {
    return this.http.delete<any>(`/api/v1/${page}/${id}`)
  }

}
