import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, switchMap, map } from 'rxjs';

interface LoginResponse { token: string }
interface UserResponse { role: string }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private token: string | null = null;
  currentRoleId: string | null = null;

  constructor(private http: HttpClient) {
    this.token = this.getToken();
  }

  login(credentials: { login: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('/api/v1/auth/login', credentials).pipe(
      tap(({ token }) => {
        localStorage.setItem('bonbon-auth-token', token);
        this.token = token;
      }),
      switchMap(res => this.fetchMyRole().pipe(map(() => res)))
    );
  }

  logout(): void {
    this.token = null;
    this.currentRoleId = null;
    localStorage.removeItem('bonbon-auth-token');  
    localStorage.removeItem('roleId');

  }
  // fkefkef
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const [, payload] = token.split('.');
      const data = JSON.parse(atob(payload));
      const exp = data.exp;

      if (!exp) return false;

      const now = Date.now() / 1000;
      if (exp < now) {
        this.logout();
        return false;
      }

      return true;
    } catch {
      this.logout();
      return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('bonbon-auth-token');
  }

  fetchMyRole(): Observable<string | null> {
    if (this.currentRoleId) return of(this.currentRoleId);
    const userId = this.extractUserId();
    if (!userId) return of(null);
    return this.http.get<UserResponse>(`/api/v1/users/${userId}`).pipe(
      tap(res => this.currentRoleId = res.role),
      map(res => res.role)
    );
  }

  private extractUserId(): string | null {
    if (!this.token) return null;
    try {
      const [, payload] = this.token.split('.');
      const json = JSON.parse(atob(payload));
      return json.payload ?? null;
    } catch {
      return null;
    }
  }
}
