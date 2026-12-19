
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

type UserRole = 'ADMIN' | 'PROJECT_MANAGER' | 'USER';
type UserStatus = 'ALL' | 'ACTIVE' | 'INACTIVE';
type SortField = 'name' | 'email' | 'role' | 'status';

interface AppUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

interface UsersResponse {
  count: number;
  users: AppUser[];
}

@Component({
  selector: 'app-admin-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-management.html',
  styleUrl: './admin-management.css'
})
export class AdminManagement implements OnInit {

  users: AppUser[] = [];

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Search and filter values
  searchText = '';
  selectedRole: 'ALL' | UserRole = 'ALL';
  selectedStatus: UserStatus = 'ALL';

  // Sorting values
  sortBy: SortField = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';

  readonly roles: UserRole[] = [
    'ADMIN',
    'PROJECT_MANAGER',
    'USER'
  ];

  currentUserId = '';

  private readonly apiUrl = 'http://localhost:3000/api/users';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const savedUser = sessionStorage.getItem('user');

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        this.currentUserId = user.id || user._id || '';
      } catch {
        this.currentUserId = '';
      }
    }

    this.loadUsers();
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${sessionStorage.getItem('token')}`
    });
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.http.get<UsersResponse>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (response) => {
        this.users = response.users || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage =
          error.error?.message ||
          'Unable to load users. Please check your login and permissions.';
        console.error('Load users error:', error);
      }
    });
  }

  // Search + role filter + status filter + sorting
  get filteredUsers(): AppUser[] {
    const search = this.searchText.trim().toLowerCase();

    const result = this.users.filter(user => {

      const matchesSearch =
        (user.name || '').toLowerCase().includes(search) ||
        (user.email || '').toLowerCase().includes(search);

      const matchesRole =
        this.selectedRole === 'ALL' ||
        user.role === this.selectedRole;

      const matchesStatus =
        this.selectedStatus === 'ALL' ||
        (this.selectedStatus === 'ACTIVE' && user.isActive) ||
        (this.selectedStatus === 'INACTIVE' && !user.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });

    return result.sort((a, b) => {
      let comparison = 0;

      switch (this.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;

        case 'email':
          comparison = a.email.localeCompare(b.email);
          break;

        case 'role':
          comparison = a.role.localeCompare(b.role);
          break;

        case 'status':
          comparison = Number(a.isActive) - Number(b.isActive);
          break;
      }

      return this.sortDirection === 'asc'
        ? comparison
        : -comparison;
    });
  }

  // Statistics
  get adminCount(): number {
    return this.users.filter(user => user.role === 'ADMIN').length;
  }

  get projectManagerCount(): number {
    return this.users.filter(user => user.role === 'PROJECT_MANAGER').length;
  }

  get regularUserCount(): number {
    return this.users.filter(user => user.role === 'USER').length;
  }

  get activeCount(): number {
    return this.users.filter(user => user.isActive).length;
  }

  get inactiveCount(): number {
    return this.users.filter(user => !user.isActive).length;
  }

  isCurrentUser(user: AppUser): boolean {
    return user._id === this.currentUserId;
  }

  // Change sorting field
  changeSort(field: SortField): void {
    if (this.sortBy === field) {
      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
  }

  // Reset search, filters and sorting
  resetFilters(): void {
    this.searchText = '';
    this.selectedRole = 'ALL';
    this.selectedStatus = 'ALL';
    this.sortBy = 'name';
    this.sortDirection = 'asc';
  }

  updateRole(user: AppUser, newRole: UserRole): void {
    if (user.role === newRole) {
      return;
    }

    if (this.isCurrentUser(user) && newRole !== 'ADMIN') {
      this.errorMessage = 'You cannot remove your own ADMIN role.';
      this.loadUsers();
      return;
    }

    this.clearMessages();

    this.http.put(
      `${this.apiUrl}/${user._id}/role`,
      { role: newRole },
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => {
        this.successMessage = `Role updated for ${user.name}.`;
        this.loadUsers();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update user role.';
        this.loadUsers();
      }
    });
  }

  toggleStatus(user: AppUser): void {
    if (this.isCurrentUser(user)) {
      this.errorMessage = 'You cannot deactivate your own account.';
      return;
    }

    const newStatus = !user.isActive;
    const action = newStatus ? 'activate' : 'deactivate';

    if (!confirm(`Are you sure you want to ${action} ${user.name}?`)) {
      return;
    }

    this.clearMessages();

    this.http.patch(
      `${this.apiUrl}/${user._id}/status`,
      { isActive: newStatus },
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => {
        this.successMessage =
          `${user.name} has been ${newStatus ? 'activated' : 'deactivated'}.`;
        this.loadUsers();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to update account status.';
        this.loadUsers();
      }
    });
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
