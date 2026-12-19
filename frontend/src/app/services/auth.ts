
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegistrationRequest {
    name: string;
    email: string;
    password: string;
}

export interface LoggedInUser {
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'PROJECT_MANAGER' | 'USER';
}

export interface LoginResponse {
    message: string;
    token: string;
    user: LoggedInUser;
}

export interface RegistrationResponse {
    message: string;
    data: LoggedInUser;
}

@Injectable({
    providedIn: 'root'
})
export class Auth {

    private readonly apiUrl = 'http://localhost:3000/api/auth';

    constructor(private http: HttpClient) {}

    // LOGIN
    login(credentials: LoginRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(
            `${this.apiUrl}/login`,
            credentials
        ).pipe(
            tap(response => {
                sessionStorage.setItem('token', response.token);
                sessionStorage.setItem(
                    'user',
                    JSON.stringify(response.user)
                );
            })
        );
    }

    // REGISTER
    register(details: RegistrationRequest): Observable<RegistrationResponse> {
        return this.http.post<RegistrationResponse>(
            `${this.apiUrl}/register`,
            details
        );
    }

    // GET TOKEN
    getToken(): string | null {
        return sessionStorage.getItem('token');
    }

    // GET LOGGED-IN USER
    getUser(): LoggedInUser | null {
        const user = sessionStorage.getItem('user');

        return user ? JSON.parse(user) as LoggedInUser : null;
    }

    // CHECK LOGIN STATUS
    isLoggedIn(): boolean {
        return !!this.getToken();
    }

    // LOGOUT
    logout(): void {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
    }
}
