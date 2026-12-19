
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Auth } from '../services/auth';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
    return () => {
        const auth = inject(Auth);
        const router = inject(Router);

        if (!auth.isLoggedIn()) {
            return router.createUrlTree(['/login']);
        }

        const user = auth.getUser();

        if (user && allowedRoles.includes(user.role)) {
            return true;
        }

        return router.createUrlTree(['/dashboard']);
    };
};
