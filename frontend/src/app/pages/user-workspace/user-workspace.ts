
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  MasterData,
  MasterDataCollection
} from '../../services/master-data';

@Component({
  selector: 'app-user-workspace',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-workspace.html',
  styleUrl: './user-workspace.css',
})
export class UserWorkspace implements OnInit {

  collections: MasterDataCollection[] = [];

  isLoading = false;
  errorMessage = '';

  // constructor(
  //   private masterData: MasterData,
  //   private cdr: ChangeDetectorRef
  // ) {}
constructor(
  private masterData: MasterData,
  private cdr: ChangeDetectorRef,
  private router: Router
) {}
  ngOnInit(): void {
    this.loadCollections();
  }
openCollection(id: string): void {
  this.router.navigate(['/collections', id]);
}
  loadCollections(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.masterData.getCollections().subscribe({

      next: (response) => {

        this.collections = response.data || [];

        console.log('Collections loaded:', this.collections);

        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Failed to load collections:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load collections. Please try again.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }
}
