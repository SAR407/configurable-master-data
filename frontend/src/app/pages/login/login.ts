
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Auth } from '../../services/auth';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login {

    email = '';
    password = '';

    errorMessage = '';
    successMessage = '';
    isLoading = false;

    constructor(
        private auth: Auth,
        private router: Router
    ) {}

    onLogin(): void {

        this.errorMessage = '';
        this.successMessage = '';

        if (!this.email.trim() || !this.password) {
            this.errorMessage = 'Please enter your email and password.';
            return;
        }

        this.isLoading = true;

        this.auth.login({
            email: this.email.trim(),
            password: this.password
        }).subscribe({

            next: (response) => {
                console.log('Login successful:', response.user);

                this.isLoading = false;
                this.successMessage = 'Login successful! Redirecting to dashboard...';

                setTimeout(() => {
                    this.router.navigate(['/dashboard']);
                }, 1500);
            },

            error: (error) => {
                console.error('Login failed:', error);

                this.isLoading = false;

                this.errorMessage =
                    error.error?.message || 'Unable to login. Please try again.';
            }
        });
    }
}
