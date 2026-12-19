


// import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';

// import {
//   MasterData,
//   MasterDataCollection,
//   MasterDataField,
//   AppUser
// } from '../../services/master-data';

// type AccessFilter = 'ALL' | 'ALL_USERS' | 'ASSIGNED' | 'NONE';
// type FieldFilter = 'ALL' | 'SMALL' | 'MEDIUM' | 'LARGE';
// type CollectionSort = 'name' | 'date';

// @Component({
//   selector: 'app-master-data-management',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './master-data-management.html',
//   styleUrl: './master-data-management.css'
// })
// export class MasterDataManagement implements OnInit {

//   collections: MasterDataCollection[] = [];
//   users: AppUser[] = [];

//   isLoading = false;
//   isSaving = false;
//   isLoadingUsers = false;

//   errorMessage = '';
//   successMessage = '';

//   // BUILT-IN COLLECTIONS
//   readonly builtInCollections = [
//     {
//       name: 'Status',
//       description: 'Manage status values such as Open, In Progress and Completed.',
//       type: 'STATUS',
//       icon: '📋'
//     },
//     {
//       name: 'Priority',
//       description: 'Manage priority values such as Low, Medium and High.',
//       type: 'PRIORITY',
//       icon: '⚡'
//     }
//   ] as const;

//   // COLLECTION SEARCH AND FILTERS
//   collectionSearchText = '';
//   selectedAccess: AccessFilter = 'ALL';
//   selectedFieldCount: FieldFilter = 'ALL';
//   sortBy: CollectionSort = 'name';
//   sortDirection: 'asc' | 'desc' = 'asc';

//   // USER SEARCH INSIDE ACCESS MODAL
//   userSearchText = '';

//   showForm = false;
//   showAccessForm = false;

//   editingId: string | null = null;
//   selectedCollection: MasterDataCollection | null = null;

//   form = {
//     name: '',
//     description: '',
//     fields: [] as MasterDataField[]
//   };

//   accessForm = {
//     allUsers: false,
//     selectedUserIds: [] as string[]
//   };

//   readonly fieldTypes = [
//     'text',
//     'number',
//     'dropdown',
//     'color',
//     'date',
//     'boolean'
//   ] as const;

//   constructor(
//     private masterData: MasterData,
//     private cdr: ChangeDetectorRef,
//     private router: Router
//   ) {}

//   ngOnInit(): void {
//     this.loadCollections();
//   }

//   // OPEN BUILT-IN COLLECTION VALUES
//   manageBuiltInValues(type: 'STATUS' | 'PRIORITY'): void {
//     this.router.navigate(['/configuration-management'], {
//       queryParams: { type }
//     });
//   }

//   // COLLECTION SEARCH + FILTER + SORT
//   get filteredCollections(): MasterDataCollection[] {
//     const search = this.collectionSearchText.trim().toLowerCase();

//     const result = this.collections.filter(collection => {

//       const matchesSearch =
//         (collection.name || '').toLowerCase().includes(search) ||
//         (collection.description || '').toLowerCase().includes(search);

//       const isAllUsers =
//         (collection.allowedRoles || []).includes('USER');

//       const assignedCount =
//         (collection.allowedUsers || []).length;

//       const matchesAccess =
//         this.selectedAccess === 'ALL' ||
//         (this.selectedAccess === 'ALL_USERS' && isAllUsers) ||
//         (this.selectedAccess === 'ASSIGNED' && !isAllUsers && assignedCount > 0) ||
//         (this.selectedAccess === 'NONE' && !isAllUsers && assignedCount === 0);

//       const fieldCount = (collection.fields || []).length;

//       const matchesFieldCount =
//         this.selectedFieldCount === 'ALL' ||
//         (this.selectedFieldCount === 'SMALL' && fieldCount >= 1 && fieldCount <= 3) ||
//         (this.selectedFieldCount === 'MEDIUM' && fieldCount >= 4 && fieldCount <= 6) ||
//         (this.selectedFieldCount === 'LARGE' && fieldCount >= 7);

//       return matchesSearch && matchesAccess && matchesFieldCount;
//     });

//     return result.sort((a, b) => {
//       let comparison = 0;

//       if (this.sortBy === 'name') {
//         comparison = (a.name || '').localeCompare(b.name || '');
//       } else {
//         const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
//         const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
//         comparison = dateA - dateB;
//       }

//       return this.sortDirection === 'asc' ? comparison : -comparison;
//     });
//   }

//   resetCollectionFilters(): void {
//     this.collectionSearchText = '';
//     this.selectedAccess = 'ALL';
//     this.selectedFieldCount = 'ALL';
//     this.sortBy = 'name';
//     this.sortDirection = 'asc';
//   }

//   changeSort(field: CollectionSort): void {
//     if (this.sortBy === field) {
//       this.sortDirection =
//         this.sortDirection === 'asc' ? 'desc' : 'asc';
//     } else {
//       this.sortBy = field;
//       this.sortDirection = 'asc';
//     }
//   }

//   get allUsersAccessCount(): number {
//     return this.collections.filter(collection =>
//       (collection.allowedRoles || []).includes('USER')
//     ).length;
//   }

//   get assignedAccessCount(): number {
//     return this.collections.filter(collection =>
//       !(collection.allowedRoles || []).includes('USER') &&
//       (collection.allowedUsers || []).length > 0
//     ).length;
//   }

//   // FILTER USERS BY NAME OR EMAIL IN ACCESS MODAL
//   get filteredAccessUsers(): AppUser[] {
//     const search = this.userSearchText.trim().toLowerCase();

//     if (!search) {
//       return this.users;
//     }

//     return this.users.filter(user =>
//       user.name.toLowerCase().includes(search) ||
//       user.email.toLowerCase().includes(search)
//     );
//   }

//   // LOAD COLLECTIONS
//   loadCollections(): void {
//     this.isLoading = true;
//     this.errorMessage = '';

//     this.masterData.getCollections().subscribe({
//       next: response => {
//         this.collections = response.data || [];
//         this.isLoading = false;
//         this.cdr.detectChanges();
//       },
//       error: error => {
//         this.errorMessage =
//           error.error?.message || 'Unable to load collections.';
//         this.isLoading = false;
//         this.cdr.detectChanges();
//       }
//     });
//   }

//   // VIEW COLLECTION RECORDS
//   viewRecords(collectionId: string): void {
//     this.router.navigate(['/collections', collectionId]);
//   }

//   // CREATE COLLECTION
//   openCreateForm(): void {
//     this.editingId = null;

//     this.form = {
//       name: '',
//       description: '',
//       fields: []
//     };

//     this.addField();

//     this.showForm = true;
//     this.showAccessForm = false;
//     this.clearMessages();
//   }

//   // EDIT COLLECTION
//   openEditForm(collection: MasterDataCollection): void {
//     this.editingId = collection._id;

//     this.form = {
//       name: collection.name,
//       description: collection.description || '',
//       fields: collection.fields.map(field => ({
//         ...field,
//         options: [...(field.options || [])]
//       }))
//     };

//     this.showForm = true;
//     this.showAccessForm = false;
//     this.clearMessages();
//   }

//   // DYNAMIC FIELD MANAGEMENT
//   addField(): void {
//     this.form.fields.push({
//       key: '',
//       label: '',
//       type: 'text',
//       required: false,
//       options: [],
//       displayOrder: this.form.fields.length
//     });
//   }

//   removeField(index: number): void {
//     this.form.fields.splice(index, 1);

//     this.form.fields.forEach((field, i) => {
//       field.displayOrder = i;
//     });
//   }

//   updateFieldKey(field: MasterDataField): void {
//     field.key = field.label
//       .trim()
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, '_')
//       .replace(/^_|_$/g, '');
//   }

//   updateDropdownOptions(field: MasterDataField, value: string): void {
//     field.options = value
//       .split(',')
//       .map(option => option.trim());
//   }

//   // SAVE COLLECTION
//   saveCollection(): void {
//     this.clearMessages();

//     if (!this.form.name.trim()) {
//       this.errorMessage = 'Collection name is required.';
//       return;
//     }

//     if (this.form.fields.length === 0) {
//       this.errorMessage = 'Add at least one field.';
//       return;
//     }

//     for (const field of this.form.fields) {
//       if (!field.label.trim()) {
//         this.errorMessage = 'Every field must have a label.';
//         return;
//       }

//       this.updateFieldKey(field);

//       if (!field.key) {
//         this.errorMessage = 'Please enter a valid field label.';
//         return;
//       }

//       if (field.type === 'dropdown') {
//         field.options = field.options.filter(
//           option => option.trim() !== ''
//         );

//         if (field.options.length === 0) {
//           this.errorMessage =
//             `Add at least one option for ${field.label}.`;
//           return;
//         }
//       } else {
//         field.options = [];
//       }
//     }

//     const keys = this.form.fields.map(field => field.key);

//     if (new Set(keys).size !== keys.length) {
//       this.errorMessage = 'Field labels must be unique.';
//       return;
//     }

//     const payload = {
//       name: this.form.name.trim(),
//       description: this.form.description.trim(),
//       fields: this.form.fields
//     };

//     const wasEditing = !!this.editingId;

//     this.isSaving = true;

//     const request = this.editingId
//       ? this.masterData.updateCollection(this.editingId, payload)
//       : this.masterData.createCollection(payload);

//     request.subscribe({
//       next: () => {
//         this.isSaving = false;
//         this.showForm = false;
//         this.editingId = null;

//         this.successMessage = wasEditing
//           ? 'Collection updated successfully.'
//           : 'Collection created successfully.';

//         this.loadCollections();
//         this.cdr.detectChanges();
//       },

//       error: error => {
//         this.isSaving = false;

//         this.errorMessage =
//           error.error?.message || 'Unable to save collection.';

//         this.cdr.detectChanges();
//       }
//     });
//   }

//   // DELETE COLLECTION
//   deleteCollection(collection: MasterDataCollection): void {
//     const confirmed = confirm(
//       `Delete "${collection.name}" and all its records? This cannot be undone.`
//     );

//     if (!confirmed) {
//       return;
//     }

//     this.clearMessages();

//     this.masterData.deleteCollection(collection._id).subscribe({
//       next: () => {
//         this.successMessage = 'Collection deleted successfully.';
//         this.loadCollections();
//       },
//       error: error => {
//         this.errorMessage =
//           error.error?.message || 'Unable to delete collection.';
//         this.cdr.detectChanges();
//       }
//     });
//   }

//   // LOAD REGISTERED USERS
//   loadUsers(): void {
//     this.isLoadingUsers = true;

//     this.masterData.getUsers().subscribe({
//       next: response => {
//         this.users = response.users || [];
//         this.isLoadingUsers = false;
//         this.cdr.detectChanges();
//       },
//       error: error => {
//         this.users = [];
//         this.isLoadingUsers = false;

//         this.errorMessage =
//           error.error?.message || 'Unable to fetch registered users.';

//         this.cdr.detectChanges();
//       }
//     });
//   }

//   // OPEN ACCESS MANAGEMENT
//   openAccessForm(collection: MasterDataCollection): void {
//     this.selectedCollection = collection;
//     this.userSearchText = '';

//     this.accessForm = {
//       allUsers: (collection.allowedRoles || []).includes('USER'),
//       selectedUserIds: (collection.allowedUsers || []).map(
//         id => String(id)
//       )
//     };

//     this.showForm = false;
//     this.showAccessForm = true;
//     this.clearMessages();

//     this.masterData.getCollectionById(collection._id).subscribe({
//       next: response => {
//         const latestCollection = response.data;

//         if (this.selectedCollection?._id !== collection._id) {
//           return;
//         }

//         this.accessForm = {
//           allUsers: (latestCollection.allowedRoles || []).includes('USER'),
//           selectedUserIds: (latestCollection.allowedUsers || []).map(
//             id => String(id)
//           )
//         };

//         this.cdr.detectChanges();
//       },
//       error: error => {
//         this.errorMessage =
//           error.error?.message || 'Unable to load current access settings.';
//         this.cdr.detectChanges();
//       }
//     });

//     this.loadUsers();
//   }

//   // SELECT / DESELECT USERS
//   toggleUserSelection(userId: string, checked: boolean): void {
//     if (checked) {
//       if (!this.accessForm.selectedUserIds.includes(userId)) {
//         this.accessForm.selectedUserIds.push(userId);
//       }
//     } else {
//       this.accessForm.selectedUserIds =
//         this.accessForm.selectedUserIds.filter(id => id !== userId);
//     }
//   }

//   isUserSelected(userId: string): boolean {
//     return this.accessForm.selectedUserIds.includes(userId);
//   }

//   // SAVE ACCESS PERMISSIONS
//   saveAccess(): void {
//     if (!this.selectedCollection) {
//       return;
//     }

//     const allowedUsers = this.accessForm.selectedUserIds;

//     const allowedRoles = this.accessForm.allUsers
//       ? ['USER']
//       : [];

//     this.isSaving = true;
//     this.clearMessages();

//     this.masterData.updateCollectionAccess(
//       this.selectedCollection._id,
//       {
//         allowedUsers,
//         allowedRoles
//       }
//     ).subscribe({
//       next: () => {
//         this.isSaving = false;
//         this.showAccessForm = false;

//         this.successMessage =
//           'Collection access updated successfully.';

//         this.loadCollections();
//       },
//       error: error => {
//         this.isSaving = false;

//         this.errorMessage =
//           error.error?.message || 'Unable to update collection access.';

//         this.cdr.detectChanges();
//       }
//     });
//   }

//   // CLOSE FORMS
//   closeForm(): void {
//     this.showForm = false;
//     this.showAccessForm = false;
//     this.editingId = null;
//     this.selectedCollection = null;
//     this.userSearchText = '';
//   }

//   clearMessages(): void {
//     this.errorMessage = '';
//     this.successMessage = '';
//   }

//   trackByIndex(index: number): number {
//     return index;
//   }

//   trackByUserId(index: number, user: AppUser): string {
//     return user._id || String(index);
//   }
// }



import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  MasterData,
  MasterDataCollection,
  MasterDataField,
  AppUser
} from '../../services/master-data';

type AccessFilter = 'ALL' | 'ALL_USERS' | 'ASSIGNED' | 'NONE';
type FieldFilter = 'ALL' | 'SMALL' | 'MEDIUM' | 'LARGE';
type CollectionSort = 'name' | 'date';

@Component({
  selector: 'app-master-data-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './master-data-management.html',
  styleUrl: './master-data-management.css'
})
export class MasterDataManagement implements OnInit {

  collections: MasterDataCollection[] = [];
  users: AppUser[] = [];

  isLoading = false;
  isSaving = false;
  isLoadingUsers = false;

  errorMessage = '';
  successMessage = '';

  // BUILT-IN COLLECTIONS
  readonly builtInCollections = [
    {
      name: 'Status',
      description: 'Manage status values such as Open, In Progress and Completed.',
      type: 'STATUS',
      icon: '📋'
    },
    {
      name: 'Priority',
      description: 'Manage priority values such as Low, Medium and High.',
      type: 'PRIORITY',
      icon: '⚡'
    }
  ] as const;

  // COLLECTION SEARCH AND FILTERS
  collectionSearchText = '';
  selectedAccess: AccessFilter = 'ALL';
  selectedFieldCount: FieldFilter = 'ALL';
  sortBy: CollectionSort = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';

  // USER SEARCH INSIDE ACCESS MODAL
  userSearchText = '';

  showForm = false;
  showAccessForm = false;

  editingId: string | null = null;
  selectedCollection: MasterDataCollection | null = null;

  form = {
    name: '',
    description: '',
    fields: [] as MasterDataField[]
  };

  accessForm = {
    allUsers: false,
    selectedUserIds: [] as string[]
  };

  readonly fieldTypes = [
    'text',
    'number',
    'dropdown',
    'color',
    'date',
    'boolean'
  ] as const;

  constructor(
    private masterData: MasterData,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCollections();
  }

  // OPEN BUILT-IN COLLECTION VALUES IN CONFIGURATION MANAGEMENT
  manageBuiltInValues(type: 'STATUS' | 'PRIORITY'): void {
    this.router.navigate(['/configuration-management'], {
      queryParams: { type }
    });
  }

  // OPEN COLLECTION RECORDS IN CONFIGURATION MANAGEMENT
  manageCollectionRecords(collectionId: string): void {
    this.router.navigate(['/configuration-management'], {
      queryParams: { collectionId }
    });
  }

  // COLLECTION SEARCH + FILTER + SORT
  get filteredCollections(): MasterDataCollection[] {
    const search = this.collectionSearchText.trim().toLowerCase();

    const result = this.collections.filter(collection => {

      const matchesSearch =
        (collection.name || '').toLowerCase().includes(search) ||
        (collection.description || '').toLowerCase().includes(search);

      const isAllUsers =
        (collection.allowedRoles || []).includes('USER');

      const assignedCount =
        (collection.allowedUsers || []).length;

      const matchesAccess =
        this.selectedAccess === 'ALL' ||
        (this.selectedAccess === 'ALL_USERS' && isAllUsers) ||
        (this.selectedAccess === 'ASSIGNED' && !isAllUsers && assignedCount > 0) ||
        (this.selectedAccess === 'NONE' && !isAllUsers && assignedCount === 0);

      const fieldCount = (collection.fields || []).length;

      const matchesFieldCount =
        this.selectedFieldCount === 'ALL' ||
        (this.selectedFieldCount === 'SMALL' && fieldCount >= 1 && fieldCount <= 3) ||
        (this.selectedFieldCount === 'MEDIUM' && fieldCount >= 4 && fieldCount <= 6) ||
        (this.selectedFieldCount === 'LARGE' && fieldCount >= 7);

      return matchesSearch && matchesAccess && matchesFieldCount;
    });

    return result.sort((a, b) => {
      let comparison = 0;

      if (this.sortBy === 'name') {
        comparison = (a.name || '').localeCompare(b.name || '');
      } else {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        comparison = dateA - dateB;
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  resetCollectionFilters(): void {
    this.collectionSearchText = '';
    this.selectedAccess = 'ALL';
    this.selectedFieldCount = 'ALL';
    this.sortBy = 'name';
    this.sortDirection = 'asc';
  }

  changeSort(field: CollectionSort): void {
    if (this.sortBy === field) {
      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
  }

  get allUsersAccessCount(): number {
    return this.collections.filter(collection =>
      (collection.allowedRoles || []).includes('USER')
    ).length;
  }

  get assignedAccessCount(): number {
    return this.collections.filter(collection =>
      !(collection.allowedRoles || []).includes('USER') &&
      (collection.allowedUsers || []).length > 0
    ).length;
  }

  // FILTER USERS BY NAME OR EMAIL IN ACCESS MODAL
  get filteredAccessUsers(): AppUser[] {
    const search = this.userSearchText.trim().toLowerCase();

    if (!search) {
      return this.users;
    }

    return this.users.filter(user =>
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search)
    );
  }

  // LOAD COLLECTIONS
  loadCollections(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.masterData.getCollections().subscribe({
      next: response => {
        this.collections = response.data || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to load collections.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // CREATE COLLECTION
  openCreateForm(): void {
    this.editingId = null;

    this.form = {
      name: '',
      description: '',
      fields: []
    };

    this.addField();

    this.showForm = true;
    this.showAccessForm = false;
    this.clearMessages();
  }

  // EDIT COLLECTION
  openEditForm(collection: MasterDataCollection): void {
    this.editingId = collection._id;

    this.form = {
      name: collection.name,
      description: collection.description || '',
      fields: collection.fields.map(field => ({
        ...field,
        options: [...(field.options || [])]
      }))
    };

    this.showForm = true;
    this.showAccessForm = false;
    this.clearMessages();
  }

  // DYNAMIC FIELD MANAGEMENT
  addField(): void {
    this.form.fields.push({
      key: '',
      label: '',
      type: 'text',
      required: false,
      options: [],
      displayOrder: this.form.fields.length
    });
  }

  removeField(index: number): void {
    this.form.fields.splice(index, 1);

    this.form.fields.forEach((field, i) => {
      field.displayOrder = i;
    });
  }

  updateFieldKey(field: MasterDataField): void {
    field.key = field.label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  updateDropdownOptions(field: MasterDataField, value: string): void {
    field.options = value
      .split(',')
      .map(option => option.trim());
  }

  // SAVE COLLECTION
  saveCollection(): void {
    this.clearMessages();

    if (!this.form.name.trim()) {
      this.errorMessage = 'Collection name is required.';
      return;
    }

    if (this.form.fields.length === 0) {
      this.errorMessage = 'Add at least one field.';
      return;
    }

    for (const field of this.form.fields) {
      if (!field.label.trim()) {
        this.errorMessage = 'Every field must have a label.';
        return;
      }

      this.updateFieldKey(field);

      if (!field.key) {
        this.errorMessage = 'Please enter a valid field label.';
        return;
      }

      if (field.type === 'dropdown') {
        field.options = field.options.filter(
          option => option.trim() !== ''
        );

        if (field.options.length === 0) {
          this.errorMessage =
            `Add at least one option for ${field.label}.`;
          return;
        }
      } else {
        field.options = [];
      }
    }

    const keys = this.form.fields.map(field => field.key);

    if (new Set(keys).size !== keys.length) {
      this.errorMessage = 'Field labels must be unique.';
      return;
    }

    const payload = {
      name: this.form.name.trim(),
      description: this.form.description.trim(),
      fields: this.form.fields
    };

    const wasEditing = !!this.editingId;

    this.isSaving = true;

    const request = this.editingId
      ? this.masterData.updateCollection(this.editingId, payload)
      : this.masterData.createCollection(payload);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.showForm = false;
        this.editingId = null;

        this.successMessage = wasEditing
          ? 'Collection updated successfully.'
          : 'Collection created successfully.';

        this.loadCollections();
        this.cdr.detectChanges();
      },

      error: error => {
        this.isSaving = false;

        this.errorMessage =
          error.error?.message || 'Unable to save collection.';

        this.cdr.detectChanges();
      }
    });
  }

  // DELETE COLLECTION
  deleteCollection(collection: MasterDataCollection): void {
    const confirmed = confirm(
      `Delete "${collection.name}" and all its records? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    this.clearMessages();

    this.masterData.deleteCollection(collection._id).subscribe({
      next: () => {
        this.successMessage = 'Collection deleted successfully.';
        this.loadCollections();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to delete collection.';
        this.cdr.detectChanges();
      }
    });
  }

  // LOAD REGISTERED USERS
  loadUsers(): void {
    this.isLoadingUsers = true;

    this.masterData.getUsers().subscribe({
      next: response => {
        this.users = response.users || [];
        this.isLoadingUsers = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.users = [];
        this.isLoadingUsers = false;

        this.errorMessage =
          error.error?.message || 'Unable to fetch registered users.';

        this.cdr.detectChanges();
      }
    });
  }

  // OPEN ACCESS MANAGEMENT
  openAccessForm(collection: MasterDataCollection): void {
    this.selectedCollection = collection;
    this.userSearchText = '';

    this.accessForm = {
      allUsers: (collection.allowedRoles || []).includes('USER'),
      selectedUserIds: (collection.allowedUsers || []).map(
        id => String(id)
      )
    };

    this.showForm = false;
    this.showAccessForm = true;
    this.clearMessages();

    this.masterData.getCollectionById(collection._id).subscribe({
      next: response => {
        const latestCollection = response.data;

        if (this.selectedCollection?._id !== collection._id) {
          return;
        }

        this.accessForm = {
          allUsers: (latestCollection.allowedRoles || []).includes('USER'),
          selectedUserIds: (latestCollection.allowedUsers || []).map(
            id => String(id)
          )
        };

        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Unable to load current access settings.';
        this.cdr.detectChanges();
      }
    });

    this.loadUsers();
  }

  // SELECT / DESELECT USERS
  toggleUserSelection(userId: string, checked: boolean): void {
    if (checked) {
      if (!this.accessForm.selectedUserIds.includes(userId)) {
        this.accessForm.selectedUserIds.push(userId);
      }
    } else {
      this.accessForm.selectedUserIds =
        this.accessForm.selectedUserIds.filter(id => id !== userId);
    }
  }

  isUserSelected(userId: string): boolean {
    return this.accessForm.selectedUserIds.includes(userId);
  }

  // SAVE ACCESS PERMISSIONS
  saveAccess(): void {
    if (!this.selectedCollection) {
      return;
    }

    const allowedUsers = this.accessForm.selectedUserIds;

    const allowedRoles = this.accessForm.allUsers
      ? ['USER']
      : [];

    this.isSaving = true;
    this.clearMessages();

    this.masterData.updateCollectionAccess(
      this.selectedCollection._id,
      {
        allowedUsers,
        allowedRoles
      }
    ).subscribe({
      next: () => {
        this.isSaving = false;
        this.showAccessForm = false;

        this.successMessage =
          'Collection access updated successfully.';

        this.loadCollections();
      },
      error: error => {
        this.isSaving = false;

        this.errorMessage =
          error.error?.message || 'Unable to update collection access.';

        this.cdr.detectChanges();
      }
    });
  }

  // CLOSE FORMS
  closeForm(): void {
    this.showForm = false;
    this.showAccessForm = false;
    this.editingId = null;
    this.selectedCollection = null;
    this.userSearchText = '';
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  trackByIndex(index: number): number {
    return index;
  }

  trackByUserId(index: number, user: AppUser): string {
    return user._id || String(index);
  }
}