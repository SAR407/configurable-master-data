
// import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { ActivatedRoute, RouterLink } from '@angular/router';

// import {
//   MasterData,
//   MasterDataCollection,
//   MasterDataRecord
// } from '../../services/master-data';

// @Component({
//   selector: 'app-collection-details',
//   standalone: true,
//   imports: [CommonModule, FormsModule, RouterLink],
//   templateUrl: './collection-details.html',
//   styleUrl: './collection-details.css'
// })
// export class CollectionDetails implements OnInit {

//   collection: MasterDataCollection | null = null;
//   records: MasterDataRecord[] = [];

//   isLoading = false;
//   isSaving = false;
//   showForm = false;
//   isEditMode = false;

//   errorMessage = '';
//   successMessage = '';

//   formValues: Record<string, any> = {};
//   editingRecordId = '';

//   // Search and filter properties
//   searchText = '';
//   searchFieldKey = 'ALL';
//   sortFieldKey = '';
//   sortDirection: 'asc' | 'desc' = 'asc';

//   constructor(
//     private route: ActivatedRoute,
//     private masterData: MasterData,
//     private cdr: ChangeDetectorRef
//   ) {}

//   ngOnInit(): void {
//     const id = this.route.snapshot.paramMap.get('id');

//     if (!id) {
//       this.errorMessage = 'Collection ID is missing.';
//       return;
//     }

//     this.loadCollection(id);
//   }

//   // Search, filter and sort records
//   get filteredRecords(): MasterDataRecord[] {
//     let result = [...this.records];

//     const search = this.searchText.trim().toLowerCase();

//     if (search) {
//       const fields = this.searchFieldKey === 'ALL'
//         ? this.collection?.fields || []
//         : (this.collection?.fields || []).filter(
//             field => field.key === this.searchFieldKey
//           );

//       result = result.filter(record =>
//         fields.some(field => {
//           const value = record.values?.[field.key];

//           if (value === null || value === undefined) {
//             return false;
//           }

//           return String(value).toLowerCase().includes(search);
//         })
//       );
//     }

//     if (this.sortFieldKey) {
//       const key = this.sortFieldKey;
//       const direction = this.sortDirection === 'asc' ? 1 : -1;

//       const field = this.collection?.fields.find(
//         item => item.key === key
//       );

//       result.sort((a, b) => {
//         const valueA = a.values?.[key];
//         const valueB = b.values?.[key];

//         if (valueA == null && valueB == null) return 0;
//         if (valueA == null) return 1;
//         if (valueB == null) return -1;

//         if (field?.type === 'number') {
//           return direction * (
//             Number(valueA) - Number(valueB)
//           );
//         }

//         return direction * String(valueA).localeCompare(
//           String(valueB),
//           undefined,
//           { numeric: true, sensitivity: 'base' }
//         );
//       });
//     }

//     return result;
//   }

//   resetRecordFilters(): void {
//     this.searchText = '';
//     this.searchFieldKey = 'ALL';
//     this.sortFieldKey = '';
//     this.sortDirection = 'asc';
//   }

//   toggleRecordSortDirection(): void {
//     this.sortDirection =
//       this.sortDirection === 'asc' ? 'desc' : 'asc';
//   }

//   loadCollection(id: string): void {
//     this.isLoading = true;
//     this.errorMessage = '';

//     this.masterData.getCollectionById(id).subscribe({
//       next: (response) => {
//         this.collection = response.data;

//         this.masterData.getRecords(id, 1, 100).subscribe({
//           next: (recordsResponse) => {
//             this.records = recordsResponse.data || [];
//             this.isLoading = false;
//             this.cdr.detectChanges();
//           },
//           error: (error) => {
//             this.errorMessage =
//               error.error?.message || 'Unable to load records.';
//             this.isLoading = false;
//             this.cdr.detectChanges();
//           }
//         });
//       },
//       error: (error) => {
//         this.errorMessage =
//           error.error?.message || 'Unable to load collection details.';
//         this.isLoading = false;
//         this.cdr.detectChanges();
//       }
//     });
//   }

//   openAddForm(): void {
//     if (!this.collection) return;

//     this.formValues = {};

//     this.collection.fields.forEach(field => {
//       this.formValues[field.key] =
//         field.type === 'boolean' ? false : '';
//     });

//     this.isEditMode = false;
//     this.editingRecordId = '';
//     this.showForm = true;
//     this.errorMessage = '';
//     this.successMessage = '';
//   }

//   editRecord(record: MasterDataRecord): void {
//     this.formValues = { ...record.values };
//     this.editingRecordId = record._id;
//     this.isEditMode = true;
//     this.showForm = true;
//     this.errorMessage = '';
//     this.successMessage = '';
//   }

//   cancelForm(): void {
//     this.showForm = false;
//     this.formValues = {};
//     this.editingRecordId = '';
//     this.errorMessage = '';
//   }

//   saveRecord(): void {
//     if (!this.collection) return;

//     for (const field of this.collection.fields) {
//       const value = this.formValues[field.key];

//       if (
//         field.required &&
//         (value === null || value === undefined || value === '')
//       ) {
//         this.errorMessage = `${field.label} is required.`;
//         return;
//       }
//     }

//     this.isSaving = true;
//     this.errorMessage = '';
//     this.successMessage = '';

//     const wasEditMode = this.isEditMode;

//     const request = wasEditMode
//       ? this.masterData.updateRecord(
//           this.collection._id,
//           this.editingRecordId,
//           this.formValues
//         )
//       : this.masterData.createRecord(
//           this.collection._id,
//           this.formValues
//         );

//     request.subscribe({
//       next: () => {
//         this.isSaving = false;
//         this.showForm = false;
//         this.formValues = {};
//         this.editingRecordId = '';

//         this.successMessage = wasEditMode
//           ? 'Record updated successfully!'
//           : 'Record added successfully!';

//         this.isEditMode = false;

//         this.loadCollection(this.collection!._id);
//         this.cdr.detectChanges();
//       },
//       error: (error) => {
//         this.isSaving = false;
//         this.errorMessage =
//           error.error?.message || 'Unable to save record.';
//         this.cdr.detectChanges();
//       }
//     });
//   }

//   deleteRecord(record: MasterDataRecord): void {
//     if (!this.collection) return;

//     const confirmed = confirm(
//       'Are you sure you want to delete this record?'
//     );

//     if (!confirmed) return;

//     this.errorMessage = '';
//     this.successMessage = '';

//     this.masterData.deleteRecord(
//       this.collection._id,
//       record._id
//     ).subscribe({
//       next: () => {
//         this.successMessage = 'Record deleted successfully!';
//         this.loadCollection(this.collection!._id);
//       },
//       error: (error) => {
//         this.errorMessage =
//           error.error?.message || 'Unable to delete record.';
//         this.cdr.detectChanges();
//       }
//     });
//   }

//   getFieldValue(record: MasterDataRecord, key: string): any {
//     const value = record.values?.[key];

//     if (value === null || value === undefined || value === '') {
//       return '-';
//     }

//     return typeof value === 'boolean'
//       ? (value ? 'Yes' : 'No')
//       : value;
//   }
// }


import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import {
  MasterData,
  MasterDataCollection,
  MasterDataRecord
} from '../../services/master-data';

@Component({
  selector: 'app-collection-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './collection-details.html',
  styleUrl: './collection-details.css'
})
export class CollectionDetails implements OnInit {

  collection: MasterDataCollection | null = null;
  records: MasterDataRecord[] = [];

  isLoading = false;
  isSaving = false;
  showForm = false;
  isEditMode = false;

  errorMessage = '';
  successMessage = '';

  formValues: Record<string, any> = {};
  editingRecordId = '';

  // Search and filter properties
  searchText = '';
  searchFieldKey = 'ALL';
  sortFieldKey = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private route: ActivatedRoute,
    private masterData: MasterData,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage = 'Collection ID is missing.';
      return;
    }

    this.loadCollection(id);
  }

  // Search, filter and sort records
  get filteredRecords(): MasterDataRecord[] {
    let result = [...this.records];

    const search = this.searchText.trim().toLowerCase();

    if (search) {
      const fields = this.searchFieldKey === 'ALL'
        ? this.collection?.fields || []
        : (this.collection?.fields || []).filter(
            field => field.key === this.searchFieldKey
          );

      result = result.filter(record =>
        fields.some(field => {
          const value = record.values?.[field.key];

          if (value === null || value === undefined) {
            return false;
          }

          return String(value).toLowerCase().includes(search);
        })
      );
    }

    if (this.sortFieldKey) {
      const key = this.sortFieldKey;
      const direction = this.sortDirection === 'asc' ? 1 : -1;

      const field = this.collection?.fields.find(
        item => item.key === key
      );

      result.sort((a, b) => {
        const valueA = a.values?.[key];
        const valueB = b.values?.[key];

        if (valueA == null && valueB == null) return 0;
        if (valueA == null) return 1;
        if (valueB == null) return -1;

        if (field?.type === 'number') {
          return direction * (
            Number(valueA) - Number(valueB)
          );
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
    this.searchText = '';
    this.searchFieldKey = 'ALL';
    this.sortFieldKey = '';
    this.sortDirection = 'asc';
  }

  toggleRecordSortDirection(): void {
    this.sortDirection =
      this.sortDirection === 'asc' ? 'desc' : 'asc';
  }

  loadCollection(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.masterData.getCollectionById(id).subscribe({
      next: (response) => {
        this.collection = response.data;

        this.masterData.getRecords(id, 1, 100).subscribe({
          next: (recordsResponse) => {
            this.records = recordsResponse.data || [];
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            this.errorMessage =
              error.error?.message || 'Unable to load records.';
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load collection details.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openAddForm(): void {
    if (!this.collection) return;

    this.formValues = {};

    this.collection.fields.forEach(field => {
      if (field.type === 'boolean') {
        this.formValues[field.key] = false;
      } else if (field.type === 'color') {
        this.formValues[field.key] = '#2563eb';
      } else {
        this.formValues[field.key] = '';
      }
    });

    this.isEditMode = false;
    this.editingRecordId = '';
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  editRecord(record: MasterDataRecord): void {
    if (!this.collection) return;

    const valuesCopy: Record<string, any> = {};
    this.collection.fields.forEach(field => {
      const val = record.values?.[field.key];
      if (field.type === 'boolean') {
        valuesCopy[field.key] = Boolean(val);
      } else if (val === null || val === undefined) {
        valuesCopy[field.key] = '';
      } else {
        valuesCopy[field.key] = val;
      }
    });

    this.formValues = valuesCopy;
    this.editingRecordId = record._id;
    this.isEditMode = true;
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelForm(): void {
    this.showForm = false;
    this.formValues = {};
    this.editingRecordId = '';
    this.errorMessage = '';
  }

  saveRecord(): void {
    if (!this.collection) return;

    const normalizedValues: Record<string, any> = {};

    for (const field of this.collection.fields) {
      const value = this.formValues[field.key];

      if (field.type === 'boolean') {
        normalizedValues[field.key] = Boolean(value);
        continue;
      }

      if (field.type === 'number') {
        const isEmpty = value === null || value === undefined || value === '';
        if (field.required && isEmpty) {
          this.errorMessage = `${field.label} is required.`;
          return;
        }
        if (isEmpty) {
          continue;
        }
        const parsed = Number(value);
        if (!Number.isFinite(parsed)) {
          this.errorMessage = `${field.label} must be a valid number.`;
          return;
        }
        normalizedValues[field.key] = parsed;
        continue;
      }

      const strVal = value === null || value === undefined ? '' : String(value);
      if (field.required && !strVal.trim()) {
        this.errorMessage = `${field.label} is required.`;
        return;
      }

      if (strVal !== '') {
        normalizedValues[field.key] = strVal;
      }
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const wasEditMode = this.isEditMode;

    const request = wasEditMode
      ? this.masterData.updateRecord(
          this.collection._id,
          this.editingRecordId,
          normalizedValues
        )
      : this.masterData.createRecord(
          this.collection._id,
          normalizedValues
        );

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.showForm = false;
        this.formValues = {};
        this.editingRecordId = '';

        this.successMessage = wasEditMode
          ? 'Record updated successfully!'
          : 'Record added successfully!';

        this.isEditMode = false;

        this.loadCollection(this.collection!._id);
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage =
          error.error?.message || 'Unable to save record.';
        this.cdr.detectChanges();
      }
    });
  }

  deleteRecord(record: MasterDataRecord): void {
    if (!this.collection) return;

    const confirmed = confirm(
      'Are you sure you want to delete this record?'
    );

    if (!confirmed) return;

    this.errorMessage = '';
    this.successMessage = '';

    this.masterData.deleteRecord(
      this.collection._id,
      record._id
    ).subscribe({
      next: () => {
        this.successMessage = 'Record deleted successfully!';
        this.loadCollection(this.collection!._id);
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to delete record.';
        this.cdr.detectChanges();
      }
    });
  }

  getFieldValue(record: MasterDataRecord, key: string): any {
    const value = record.values?.[key];

    if (value === null || value === undefined || value === '') {
      return '-';
    }

    return typeof value === 'boolean'
      ? (value ? 'Yes' : 'No')
      : value;
  }
}