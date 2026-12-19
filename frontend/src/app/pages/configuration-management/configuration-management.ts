
// import { Component, OnInit, signal } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// import {
//   MasterData,
//   Configuration,
//   MasterDataCollection,
//   MasterDataRecord
// } from '../../services/master-data';

// type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';
// type SortField = 'name' | 'displayOrder';

// @Component({
//   selector: 'app-configuration-management',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './configuration-management.html',
//   styleUrl: './configuration-management.css'
// })
// export class ConfigurationManagement implements OnInit {

//   // STATUS AND PRIORITY DATA
//   configurations = signal<Configuration[]>([]);
//   selectedType = signal<'STATUS' | 'PRIORITY'>('STATUS');

//   // DYNAMIC COLLECTION DATA
//   collections = signal<MasterDataCollection[]>([]);
//   selectedCollectionId = signal<string | null>(null);
//   records = signal<MasterDataRecord[]>([]);

//   isRecordsLoading = signal(false);

//   // COMMON LOADING AND FORM STATE
//   isLoading = signal(false);
//   isSaving = signal(false);
//   showForm = signal(false);
//   editingId = signal<string | null>(null);

//   message = signal('');
//   errorMessage = signal('');

//   // STATUS / PRIORITY FILTERS
//   searchText = signal('');
//   selectedStatus = signal<StatusFilter>('ALL');
//   sortBy = signal<SortField>('displayOrder');
//   sortDirection = signal<'asc' | 'desc'>('asc');

//   // RECORD SEARCH
//   recordSearchText = signal('');

//   form = {
//     name: '',
//     color: '#2563eb',
//     displayOrder: 1
//   };

//   constructor(private masterData: MasterData) {}

//   ngOnInit(): void {
//     this.loadConfigurations();
//     this.loadCollections();
//   }

//   // CURRENTLY SELECTED COLLECTION

//   get activeCollection(): MasterDataCollection | null {
//     const id = this.selectedCollectionId();

//     return this.collections().find(
//       collection => collection._id === id
//     ) || null;
//   }

//   // SORT COLLECTION FIELDS BY DISPLAY ORDER

//   get orderedFields() {
//     return [...(this.activeCollection?.fields || [])]
//       .sort((a, b) => a.displayOrder - b.displayOrder);
//   }

//   // FILTER STATUS / PRIORITY VALUES

//   get filteredConfigurations(): Configuration[] {
//     let result = [...this.configurations()];

//     const search = this.searchText().trim().toLowerCase();

//     if (search) {
//       result = result.filter(item =>
//         item.name.toLowerCase().includes(search)
//       );
//     }

//     const status = this.selectedStatus();

//     if (status === 'ACTIVE') {
//       result = result.filter(item => item.isActive);
//     } else if (status === 'INACTIVE') {
//       result = result.filter(item => !item.isActive);
//     }

//     const field = this.sortBy();
//     const direction = this.sortDirection() === 'asc' ? 1 : -1;

//     result.sort((a, b) => {
//       if (field === 'name') {
//         return direction * a.name.localeCompare(b.name);
//       }

//       return direction * (a.displayOrder - b.displayOrder);
//     });

//     return result;
//   }

//   // SEARCH ACTUAL RECORD VALUES

//   get filteredRecords(): MasterDataRecord[] {
//     const search = this.recordSearchText().trim().toLowerCase();

//     let result = [...this.records()];

//     if (search) {
//       result = result.filter(record =>
//         this.orderedFields.some(field => {
//           const value = record.values?.[field.key];

//           return String(value ?? '')
//             .toLowerCase()
//             .includes(search);
//         })
//       );
//     }

//     return result;
//   }

//   // DISPLAY DIFFERENT DATA TYPES PROPERLY

//   displayValue(value: any): string {
//     if (value === null || value === undefined || value === '') {
//       return '-';
//     }

//     if (typeof value === 'boolean') {
//       return value ? 'Yes' : 'No';
//     }

//     if (typeof value === 'object') {
//       return JSON.stringify(value);
//     }

//     return String(value);
//   }

//   // LOAD STATUS / PRIORITY

//   loadConfigurations(): void {
//     this.isLoading.set(true);
//     this.configurations.set([]);
//     this.errorMessage.set('');

//     const requestedType = this.selectedType();

//     this.masterData.getConfigurations(requestedType).subscribe({
//       next: response => {
//         if (this.selectedType() !== requestedType) {
//           return;
//         }

//         this.configurations.set(response.data || []);
//         this.isLoading.set(false);
//       },
//       error: error => {
//         console.error('CONFIGURATION ERROR:', error);

//         this.errorMessage.set(
//           error.error?.message || 'Unable to load configurations'
//         );

//         this.isLoading.set(false);
//       }
//     });
//   }

//   // LOAD ALL COLLECTION DEFINITIONS

//   loadCollections(): void {
//     this.masterData.getCollections().subscribe({
//       next: response => {
//         this.collections.set(response.data || []);

//         const selectedId = this.selectedCollectionId();

//         if (
//           selectedId &&
//           !this.collections().some(item => item._id === selectedId)
//         ) {
//           this.selectedCollectionId.set(null);
//           this.records.set([]);
//         }
//       },
//       error: error => {
//         console.error('COLLECTION ERROR:', error);

//         this.errorMessage.set(
//           error.error?.message || 'Unable to load collections'
//         );
//       }
//     });
//   }

//   // SELECT STATUS TAB

//   changeType(type: 'STATUS' | 'PRIORITY'): void {
//     this.selectedType.set(type);
//     this.selectedCollectionId.set(null);

//     this.records.set([]);
//     this.recordSearchText.set('');

//     this.showForm.set(false);
//     this.message.set('');

//     this.resetFilters();
//     this.loadConfigurations();
//   }

//   // SELECT PRIORITY OR OTHER DYNAMIC COLLECTION TAB

//   selectCollection(collection: MasterDataCollection): void {
//     this.selectedCollectionId.set(collection._id);

//     this.records.set([]);
//     this.recordSearchText.set('');

//     this.showForm.set(false);
//     this.editingId.set(null);

//     this.message.set('');
//     this.errorMessage.set('');

//     this.loadCollectionRecords(collection._id);
//   }

//   // FETCH ACTUAL RECORDS

//   loadCollectionRecords(collectionId: string): void {
//     this.isRecordsLoading.set(true);
//     this.records.set([]);

//     this.masterData.getRecords(collectionId, 1, 100).subscribe({
//       next: response => {

//         // Prevent an older request from replacing the selected tab's data.
//         if (this.selectedCollectionId() !== collectionId) {
//           return;
//         }

//         this.records.set(response.data || []);
//         this.isRecordsLoading.set(false);
//       },
//       error: error => {
//         if (this.selectedCollectionId() !== collectionId) {
//           return;
//         }

//         console.error('RECORD ERROR:', error);

//         this.errorMessage.set(
//           error.error?.message || 'Unable to load collection records'
//         );

//         this.isRecordsLoading.set(false);
//       }
//     });
//   }

//   // REFRESH CURRENT TAB

//   refreshCurrentView(): void {
//     const collectionId = this.selectedCollectionId();

//     if (collectionId) {
//       this.loadCollectionRecords(collectionId);
//     } else {
//       this.loadConfigurations();
//     }
//   }

//   // RESET FILTERS

//   resetFilters(): void {
//     this.searchText.set('');
//     this.selectedStatus.set('ALL');
//     this.sortBy.set('displayOrder');
//     this.sortDirection.set('asc');
//   }

//   toggleSortDirection(): void {
//     this.sortDirection.update(value =>
//       value === 'asc' ? 'desc' : 'asc'
//     );
//   }

//   // CREATE STATUS / PRIORITY

//   openCreateForm(): void {
//     this.editingId.set(null);

//     this.form = {
//       name: '',
//       color: '#2563eb',
//       displayOrder: this.configurations().length + 1
//     };

//     this.showForm.set(true);
//     this.message.set('');
//     this.errorMessage.set('');
//   }

//   // EDIT STATUS / PRIORITY

//   openEditForm(configuration: Configuration): void {
//     this.editingId.set(configuration._id);

//     this.form = {
//       name: configuration.name,
//       color: configuration.color,
//       displayOrder: configuration.displayOrder
//     };

//     this.showForm.set(true);
//     this.message.set('');
//     this.errorMessage.set('');
//   }

//   cancelForm(): void {
//     this.showForm.set(false);
//     this.editingId.set(null);
//   }

//   // SAVE STATUS / PRIORITY

//   saveConfiguration(): void {
//     if (!this.form.name.trim()) {
//       this.errorMessage.set('Please enter a name');
//       return;
//     }

//     if (
//       !Number.isInteger(Number(this.form.displayOrder)) ||
//       Number(this.form.displayOrder) < 1
//     ) {
//       this.errorMessage.set(
//         'Display order must be a positive integer'
//       );
//       return;
//     }

//     const payload = {
//       type: this.selectedType(),
//       name: this.form.name.trim(),
//       color: this.form.color,
//       displayOrder: Number(this.form.displayOrder)
//     };

//     this.isSaving.set(true);
//     this.errorMessage.set('');

//     const currentEditingId = this.editingId();

//     const request = currentEditingId
//       ? this.masterData.updateConfiguration(currentEditingId, payload)
//       : this.masterData.createConfiguration(payload);

//     request.subscribe({
//       next: () => {
//         this.message.set(
//           currentEditingId
//             ? 'Configuration updated successfully'
//             : 'Configuration created successfully'
//         );

//         this.showForm.set(false);
//         this.editingId.set(null);
//         this.isSaving.set(false);

//         this.loadConfigurations();
//       },
//       error: error => {
//         this.errorMessage.set(
//           error.error?.message || 'Unable to save configuration'
//         );

//         this.isSaving.set(false);
//       }
//     });
//   }

//   // ACTIVATE / DEACTIVATE STATUS OR PRIORITY

//   toggleStatus(configuration: Configuration): void {
//     const newStatus = !configuration.isActive;

//     this.masterData
//       .toggleConfigurationStatus(configuration._id, newStatus)
//       .subscribe({
//         next: () => {
//           this.configurations.update(items =>
//             items.map(item =>
//               item._id === configuration._id
//                 ? { ...item, isActive: newStatus }
//                 : item
//             )
//           );

//           this.message.set(
//             newStatus
//               ? 'Configuration activated'
//               : 'Configuration deactivated'
//           );

//           this.errorMessage.set('');
//         },
//         error: error => {
//           this.errorMessage.set(
//             error.error?.message || 'Unable to update status'
//           );
//         }
//       });
//   }
// }


import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  MasterData,
  Configuration,
  MasterDataCollection,
  MasterDataRecord
} from '../../services/master-data';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';
type SortField = 'name' | 'displayOrder';

@Component({
  selector: 'app-configuration-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './configuration-management.html',
  styleUrl: './configuration-management.css'
})
export class ConfigurationManagement implements OnInit {

  // STATUS AND PRIORITY DATA
  configurations = signal<Configuration[]>([]);
  selectedType = signal<'STATUS' | 'PRIORITY'>('STATUS');

  // DYNAMIC COLLECTION DATA
  collections = signal<MasterDataCollection[]>([]);
  selectedCollectionId = signal<string | null>(null);
  records = signal<MasterDataRecord[]>([]);

  isRecordsLoading = signal(false);
  isRecordSaving = signal(false);
  showRecordForm = signal(false);
  editingRecordId = signal<string | null>(null);
  recordFormValues: Record<string, any> = {};

  // RECORD SEARCH, FILTER & SORT
  recordSearchText = signal('');
  recordSearchFieldKey = signal<string>('ALL');
  recordSortFieldKey = signal<string>('');
  recordSortDirection = signal<'asc' | 'desc'>('asc');

  // COMMON LOADING AND FORM STATE
  isLoading = signal(false);
  isSaving = signal(false);
  showForm = signal(false);
  editingId = signal<string | null>(null);

  message = signal('');
  errorMessage = signal('');

  // STATUS / PRIORITY FILTERS
  searchText = signal('');
  selectedStatus = signal<StatusFilter>('ALL');
  sortBy = signal<SortField>('displayOrder');
  sortDirection = signal<'asc' | 'desc'>('asc');

  form = {
    name: '',
    color: '#2563eb',
    displayOrder: 1
  };

  constructor(
    private masterData: MasterData,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const queryType = this.route.snapshot.queryParamMap.get('type');
    const queryCollectionId = this.route.snapshot.queryParamMap.get('collectionId');

    if (queryCollectionId) {
      this.selectedCollectionId.set(queryCollectionId);
      this.loadCollections(queryCollectionId);
      this.loadCollectionRecords(queryCollectionId);
    } else {
      if (queryType === 'STATUS' || queryType === 'PRIORITY') {
        this.selectedType.set(queryType);
      }
      this.loadConfigurations();
      this.loadCollections();
    }
  }

  // CURRENTLY SELECTED COLLECTION
  get activeCollection(): MasterDataCollection | null {
    const id = this.selectedCollectionId();

    return this.collections().find(
      collection => collection._id === id
    ) || null;
  }

  // SORT COLLECTION FIELDS BY DISPLAY ORDER
  get orderedFields() {
    return [...(this.activeCollection?.fields || [])]
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  // FILTER STATUS / PRIORITY VALUES
  get filteredConfigurations(): Configuration[] {
    let result = [...this.configurations()];

    const search = this.searchText().trim().toLowerCase();

    if (search) {
      result = result.filter(item =>
        item.name.toLowerCase().includes(search)
      );
    }

    const status = this.selectedStatus();

    if (status === 'ACTIVE') {
      result = result.filter(item => item.isActive);
    } else if (status === 'INACTIVE') {
      result = result.filter(item => !item.isActive);
    }

    const field = this.sortBy();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;

    result.sort((a, b) => {
      if (field === 'name') {
        return direction * a.name.localeCompare(b.name);
      }

      return direction * (a.displayOrder - b.displayOrder);
    });

    return result;
  }

  // SEARCH, FILTER & SORT ACTUAL RECORD VALUES
  get filteredRecords(): MasterDataRecord[] {
    let result = [...this.records()];

    const search = this.recordSearchText().trim().toLowerCase();
    const searchField = this.recordSearchFieldKey();

    if (search) {
      const fieldsToSearch = searchField === 'ALL'
        ? this.orderedFields
        : this.orderedFields.filter(field => field.key === searchField);

      result = result.filter(record =>
        fieldsToSearch.some(field => {
          const value = record.values?.[field.key];
          if (value === null || value === undefined) {
            return false;
          }
          return String(value).toLowerCase().includes(search);
        })
      );
    }

    const sortKey = this.recordSortFieldKey();
    if (sortKey) {
      const direction = this.recordSortDirection() === 'asc' ? 1 : -1;
      const fieldMeta = this.orderedFields.find(item => item.key === sortKey);

      result.sort((a, b) => {
        const valueA = a.values?.[sortKey];
        const valueB = b.values?.[sortKey];

        if (valueA == null && valueB == null) return 0;
        if (valueA == null) return 1;
        if (valueB == null) return -1;

        if (fieldMeta?.type === 'number') {
          return direction * (Number(valueA) - Number(valueB));
        }

        return direction * String(valueA).localeCompare(
          String(valueB),
          undefined,
          { numeric: true, sensitivity: 'base' }
        );
      });
    }

    return result;
  }

  resetRecordFilters(): void {
    this.recordSearchText.set('');
    this.recordSearchFieldKey.set('ALL');
    this.recordSortFieldKey.set('');
    this.recordSortDirection.set('asc');
  }

  toggleRecordSortDirection(): void {
    this.recordSortDirection.update(dir => (dir === 'asc' ? 'desc' : 'asc'));
  }

  // DISPLAY DIFFERENT DATA TYPES PROPERLY
  displayValue(value: any): string {
    if (value === null || value === undefined || value === '') {
      return '-';
    }

    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }

  // LOAD STATUS / PRIORITY
  loadConfigurations(): void {
    this.isLoading.set(true);
    this.configurations.set([]);
    this.errorMessage.set('');

    const requestedType = this.selectedType();

    this.masterData.getConfigurations(requestedType).subscribe({
      next: response => {
        if (this.selectedType() !== requestedType) {
          return;
        }

        this.configurations.set(response.data || []);
        this.isLoading.set(false);
      },
      error: error => {
        console.error('CONFIGURATION ERROR:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load configurations'
        );

        this.isLoading.set(false);
      }
    });
  }

  // LOAD ALL COLLECTION DEFINITIONS
  loadCollections(preferredCollectionId?: string): void {
    this.masterData.getCollections().subscribe({
      next: response => {
        const loaded = response.data || [];
        this.collections.set(loaded);

        const targetId = preferredCollectionId ?? this.selectedCollectionId();

        if (
          targetId &&
          !loaded.some(item => item._id === targetId)
        ) {
          this.selectedCollectionId.set(null);
          this.records.set([]);
          this.loadConfigurations();
        }
      },
      error: error => {
        console.error('COLLECTION ERROR:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load collections'
        );
      }
    });
  }

  // SELECT STATUS OR PRIORITY TAB
  changeType(type: 'STATUS' | 'PRIORITY'): void {
    this.selectedType.set(type);
    this.selectedCollectionId.set(null);

    this.records.set([]);
    this.cancelRecordForm();
    this.resetRecordFilters();

    this.showForm.set(false);
    this.message.set('');

    this.resetFilters();
    this.loadConfigurations();
  }

  // SELECT DYNAMIC COLLECTION TAB
  selectCollection(collection: MasterDataCollection): void {
    this.selectedCollectionId.set(collection._id);

    this.records.set([]);
    this.cancelRecordForm();
    this.resetRecordFilters();

    this.showForm.set(false);
    this.editingId.set(null);

    this.message.set('');
    this.errorMessage.set('');

    this.loadCollectionRecords(collection._id);
  }

  // FETCH ACTUAL RECORDS
  loadCollectionRecords(collectionId: string): void {
    this.isRecordsLoading.set(true);
    this.records.set([]);

    this.masterData.getRecords(collectionId, 1, 100).subscribe({
      next: response => {
        if (this.selectedCollectionId() !== collectionId) {
          return;
        }

        this.records.set(response.data || []);
        this.isRecordsLoading.set(false);
      },
      error: error => {
        if (this.selectedCollectionId() !== collectionId) {
          return;
        }

        console.error('RECORD ERROR:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load collection records'
        );

        this.isRecordsLoading.set(false);
      }
    });
  }

  // DYNAMIC COLLECTION RECORD CRUD
  openAddRecordForm(): void {
    const collection = this.activeCollection;
    if (!collection) return;

    const initialValues: Record<string, any> = {};
    for (const field of collection.fields) {
      if (field.type === 'boolean') {
        initialValues[field.key] = false;
      } else if (field.type === 'color') {
        initialValues[field.key] = '#2563eb';
      } else {
        initialValues[field.key] = '';
      }
    }

    this.recordFormValues = initialValues;
    this.editingRecordId.set(null);
    this.showRecordForm.set(true);
    this.message.set('');
    this.errorMessage.set('');
  }

  openEditRecordForm(record: MasterDataRecord): void {
    const collection = this.activeCollection;
    if (!collection) return;

    const valuesCopy: Record<string, any> = {};
    for (const field of collection.fields) {
      const existing = record.values?.[field.key];
      if (field.type === 'boolean') {
        valuesCopy[field.key] = Boolean(existing);
      } else if (existing === null || existing === undefined) {
        valuesCopy[field.key] = '';
      } else {
        valuesCopy[field.key] = existing;
      }
    }

    this.recordFormValues = valuesCopy;
    this.editingRecordId.set(record._id);
    this.showRecordForm.set(true);
    this.message.set('');
    this.errorMessage.set('');
  }

  cancelRecordForm(): void {
    this.showRecordForm.set(false);
    this.editingRecordId.set(null);
    this.recordFormValues = {};
  }

  saveRecord(): void {
    const collection = this.activeCollection;
    if (!collection) return;

    const normalizedValues: Record<string, any> = {};

    for (const field of collection.fields) {
      const raw = this.recordFormValues[field.key];

      if (field.type === 'boolean') {
        normalizedValues[field.key] = Boolean(raw);
        continue;
      }

      if (field.type === 'number') {
        const isEmpty = raw === '' || raw === null || raw === undefined;
        if (field.required && isEmpty) {
          this.errorMessage.set(`${field.label} is required`);
          return;
        }
        if (isEmpty) {
          continue;
        }
        const num = Number(raw);
        if (!Number.isFinite(num)) {
          this.errorMessage.set(`${field.label} must be a valid number`);
          return;
        }
        normalizedValues[field.key] = num;
        continue;
      }

      const strVal = raw === null || raw === undefined ? '' : String(raw);
      if (field.required && !strVal.trim()) {
        this.errorMessage.set(`${field.label} is required`);
        return;
      }

      if (strVal !== '') {
        normalizedValues[field.key] = strVal;
      }
    }

    this.isRecordSaving.set(true);
    this.errorMessage.set('');
    this.message.set('');

    const currentRecordId = this.editingRecordId();
    const request = currentRecordId
      ? this.masterData.updateRecord(collection._id, currentRecordId, normalizedValues)
      : this.masterData.createRecord(collection._id, normalizedValues);

    request.subscribe({
      next: () => {
        this.isRecordSaving.set(false);
        this.cancelRecordForm();
        this.message.set(
          currentRecordId
            ? 'Record updated successfully'
            : 'Record created successfully'
        );
        this.loadCollectionRecords(collection._id);
      },
      error: error => {
        this.isRecordSaving.set(false);
        this.errorMessage.set(
          error.error?.message || 'Unable to save record'
        );
      }
    });
  }

  deleteRecord(record: MasterDataRecord): void {
    const collection = this.activeCollection;
    if (!collection) return;

    if (!confirm('Are you sure you want to delete this record?')) {
      return;
    }

    this.errorMessage.set('');
    this.message.set('');

    this.masterData.deleteRecord(collection._id, record._id).subscribe({
      next: () => {
        this.message.set('Record deleted successfully');
        this.loadCollectionRecords(collection._id);
      },
      error: error => {
        this.errorMessage.set(
          error.error?.message || 'Unable to delete record'
        );
      }
    });
  }

  // REFRESH CURRENT TAB
  refreshCurrentView(): void {
    const collectionId = this.selectedCollectionId();

    if (collectionId) {
      this.loadCollectionRecords(collectionId);
    } else {
      this.loadConfigurations();
    }
  }

  // RESET FILTERS
  resetFilters(): void {
    this.searchText.set('');
    this.selectedStatus.set('ALL');
    this.sortBy.set('displayOrder');
    this.sortDirection.set('asc');
  }

  toggleSortDirection(): void {
    this.sortDirection.update(value =>
      value === 'asc' ? 'desc' : 'asc'
    );
  }

  // CREATE STATUS / PRIORITY
  openCreateForm(): void {
    this.editingId.set(null);

    this.form = {
      name: '',
      color: '#2563eb',
      displayOrder: this.configurations().length + 1
    };

    this.showForm.set(true);
    this.message.set('');
    this.errorMessage.set('');
  }

  // EDIT STATUS / PRIORITY
  openEditForm(configuration: Configuration): void {
    this.editingId.set(configuration._id);

    this.form = {
      name: configuration.name,
      color: configuration.color,
      displayOrder: configuration.displayOrder
    };

    this.showForm.set(true);
    this.message.set('');
    this.errorMessage.set('');
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  // SAVE STATUS / PRIORITY
  saveConfiguration(): void {
    if (!this.form.name.trim()) {
      this.errorMessage.set('Please enter a name');
      return;
    }

    if (
      !Number.isInteger(Number(this.form.displayOrder)) ||
      Number(this.form.displayOrder) < 1
    ) {
      this.errorMessage.set(
        'Display order must be a positive integer'
      );
      return;
    }

    const payload = {
      type: this.selectedType(),
      name: this.form.name.trim(),
      color: this.form.color,
      displayOrder: Number(this.form.displayOrder)
    };

    this.isSaving.set(true);
    this.errorMessage.set('');

    const currentEditingId = this.editingId();

    const request = currentEditingId
      ? this.masterData.updateConfiguration(currentEditingId, payload)
      : this.masterData.createConfiguration(payload);

    request.subscribe({
      next: () => {
        this.message.set(
          currentEditingId
            ? 'Configuration updated successfully'
            : 'Configuration created successfully'
        );

        this.showForm.set(false);
        this.editingId.set(null);
        this.isSaving.set(false);

        this.loadConfigurations();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.message || 'Unable to save configuration'
        );

        this.isSaving.set(false);
      }
    });
  }

  // ACTIVATE / DEACTIVATE STATUS OR PRIORITY
  toggleStatus(configuration: Configuration): void {
    const newStatus = !configuration.isActive;

    this.masterData
      .toggleConfigurationStatus(configuration._id, newStatus)
      .subscribe({
        next: () => {
          this.configurations.update(items =>
            items.map(item =>
              item._id === configuration._id
                ? { ...item, isActive: newStatus }
                : item
            )
          );

          this.message.set(
            newStatus
              ? 'Configuration activated'
              : 'Configuration deactivated'
          );

          this.errorMessage.set('');
        },
        error: error => {
          this.errorMessage.set(
            error.error?.message || 'Unable to update status'
          );
        }
      });
  }
}
