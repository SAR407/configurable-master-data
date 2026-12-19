
// import { Routes } from '@angular/router';

// import { Login } from './pages/login/login';
// import { Register } from './pages/register/register';
// import { Dashboard } from './pages/dashboard/dashboard';
// import { ConfigurationManagement } from './pages/configuration-management/configuration-management';

// import { CollectionDetails } from './pages/collection-details/collection-details';

// import { AdminManagement } from './pages/admin-management/admin-management';
// import { MasterDataManagement } from './pages/master-data-management/master-data-management';
// import { UserWorkspace } from './pages/user-workspace/user-workspace';

// import { authGuard } from './guards/auth-guard';
// import { roleGuard } from './guards/role-guard';

// export const routes: Routes = [

//     {
//         path: '',
//         redirectTo: 'register',
//         pathMatch: 'full'
//     },
//     {
//   path: 'configuration-management',
//   component: ConfigurationManagement,
//   canActivate: [authGuard]
// },

//     {
//         path: 'register',
//         component: Register
//     },

//     {
//         path: 'login',
//         component: Login
//     },

//     {
//         path: 'dashboard',
//         component: Dashboard,
//         canActivate: [authGuard]
//     },

//     {
//     path: 'collections/:id',
//     component: CollectionDetails,
//     canActivate: [authGuard]
// },

//     {
//         path: 'admin-management',
//         component: AdminManagement,
//         canActivate: [authGuard, roleGuard(['ADMIN'])]
//     },

//     {
//         path: 'master-data-management',
//         component: MasterDataManagement,
//         canActivate: [
//             authGuard,
//             roleGuard(['ADMIN', 'PROJECT_MANAGER'])
//         ]
//     },

//     {
//         path: 'user-workspace',
//         component: UserWorkspace,
//         canActivate: [authGuard, roleGuard(['USER'])]
//     },

//     {
//         path: '**',
//         redirectTo: 'register'
//     }
// ];


import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Dashboard } from './pages/dashboard/dashboard';
import { ConfigurationManagement } from './pages/configuration-management/configuration-management';

import { CollectionDetails } from './pages/collection-details/collection-details';

import { AdminManagement } from './pages/admin-management/admin-management';
import { MasterDataManagement } from './pages/master-data-management/master-data-management';
import { UserWorkspace } from './pages/user-workspace/user-workspace';

import { authGuard } from './guards/auth-guard';
import { roleGuard } from './guards/role-guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'register',
        pathMatch: 'full'
    },
    {
        path: 'configuration-management',
        component: ConfigurationManagement,
        canActivate: [
            authGuard,
            roleGuard(['ADMIN', 'PROJECT_MANAGER'])
        ]
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'dashboard',
        component: Dashboard,
        canActivate: [authGuard]
    },
    {
        path: 'collections/:id',
        component: CollectionDetails,
        canActivate: [authGuard, roleGuard(['USER'])]
    },
    {
        path: 'admin-management',
        component: AdminManagement,
        canActivate: [authGuard, roleGuard(['ADMIN'])]
    },
    {
        path: 'master-data-management',
        component: MasterDataManagement,
        canActivate: [
            authGuard,
            roleGuard(['ADMIN', 'PROJECT_MANAGER'])
        ]
    },
    {
        path: 'user-workspace',
        component: UserWorkspace,
        canActivate: [authGuard, roleGuard(['USER'])]
    },
    {
        path: '**',
        redirectTo: 'register'
    }
];