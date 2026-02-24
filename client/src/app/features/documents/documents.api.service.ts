import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, throwError, of } from 'rxjs';
import { DocumentTemplate } from './documents.types';


type ApiEnvelope<T> = { status: string; code: number; message?: string; data?: T };
type TemplatesDto = { templates: DocumentTemplate[] };

type TemplatesApiResponse = {
  status: string;
  code: number;
  message?: string;
  data?: { templates?: any[] };
  templates?: any[];
};

export type UploadTemplateResponse = {
  status: string;
  code: number;
  message: string;
  id: string;
  semanticName: string;
  objectName: string;
  placeholders: any[];
};


@Injectable({ providedIn: 'root' })
export class DocumentsApiService {
  private baseUrl = '/docs-api/api';

  constructor(private http: HttpClient) { }

  private pickTemplates(res: any): any[] {
    return (res?.data?.templates ?? res?.templates ?? []) as any[];
  }

  // ===== LIST =====
  getTemplates(): Observable<DocumentTemplate[]> {
    return this.http
      .get<TemplatesApiResponse>(`${this.baseUrl}/templates`)
      .pipe(
        map((r) => {
          const arr = this.pickTemplates(r);

          // /templates может вернуть string[] ИЛИ object[]
          return arr
            .map((x: any) => {
              // case 1: string[]
              if (typeof x === 'string') {
                const name = x.trim();
                return {
                  id: name,            // раз бэк не даёт id — используем name как id
                  name,
                  tags: [],
                  updated_at: null,
                } as DocumentTemplate;
              }

              // case 2: object[]
              if (x && typeof x === 'object') {
                const name = String(x.name ?? x.semanticName ?? '').trim();

                const placeholdersArr = Array.isArray(x.placeholders) ? x.placeholders : [];
                const tagsFromPlaceholders = placeholdersArr
                  .map((p: any) => String(p?.label ?? p?.title ?? p?.name ?? p?.key ?? '').trim())
                  .filter(Boolean);

                const rawTags = Array.isArray(x.tags) ? x.tags : [];
                const tags = rawTags.length ? rawTags : tagsFromPlaceholders;

                return {
                  id: String(x.id ?? name),
                  name,
                  tags,
                  updated_at: (x.updated_at ?? x.updatedAt ?? x.updatedAtUtc ?? null) as string | null,
                  placeholders: placeholdersArr, // если хочешь хранить
                } as any;
              }

              return null;
            })
            .filter((t): t is DocumentTemplate => !!t && !!t.name);
        })
      );
  }



  getTemplateNamesFor(searchQuery: string): Observable<string[]> {
    const q = encodeURIComponent(searchQuery);

    return this.http
      .get<TemplatesApiResponse>(`${this.baseUrl}/templates-for/${q}`)
      .pipe(
        map((r) => {
          const arr = this.pickTemplates(r);

          // тут может быть string[] ИЛИ [{name:...}]
          return arr
            .map((x: any) => (typeof x === 'string' ? x : (x?.name ?? x?.semanticName)))
            .filter(Boolean)
            .map((x: any) => String(x));
        })
      );
  }


  getTemplateNamesForWithFallback(searchQuery: string | null): Observable<string[]> {
    if (!searchQuery) return of([]);

    return this.getTemplateNamesFor(searchQuery).pipe(
      catchError((err) => {
        const alt = this.altSearchQuery(searchQuery);
        if (!alt) return throwError(() => err);
        return this.getTemplateNamesFor(alt);
      })
    );
  }


  // ===== UPLOAD (JSON base64) =====
  uploadTemplate(payload: { semanticName: string; templateFile: File; overwrite?: boolean }): Observable<UploadTemplateResponse> {
    const fd = new FormData();
    fd.append('semanticName', payload.semanticName);
    fd.append('templateFile', payload.templateFile, payload.templateFile.name);
    if (payload.overwrite !== undefined) fd.append('overwrite', String(payload.overwrite));
    return this.http.post<UploadTemplateResponse>(`${this.baseUrl}/templates/upload`, fd);
  }

  private altSearchQuery(q: string): string | null {
    const map: Record<string, string> = {
      person_collection: 'person_single',
      person_single: 'person_collection',
    };
    return map[q] ?? null;
  }

  downloadTemplate(idOrName: string) {
    return this.http.get(`${this.baseUrl}/templates/${encodeURIComponent(idOrName)}/download`, {
      responseType: 'blob',
    });
  }

  deleteTemplate(idOrName: string) {
    return this.http.delete(`${this.baseUrl}/templates/${encodeURIComponent(idOrName)}`);
  }

  // если есть bulk:
  deleteTemplates(ids: string[]) {
    return this.http.post(`${this.baseUrl}/templates/bulk-delete`, { ids });
  }
}
