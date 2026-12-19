
import { Component } from '@angular/core';
import { Auth } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard {

    showProfile = false;

    constructor(
        private auth: Auth,
        private router: Router
    ) {}

    get user() {
        return this.auth.getUser();
    }

    toggleProfile(): void {
        this.showProfile = !this.showProfile;
    }

    onLogout(): void {
        this.auth.logout();
        this.router.navigate(['/login']);
    }
}
