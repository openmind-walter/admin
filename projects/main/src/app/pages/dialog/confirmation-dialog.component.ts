import { Component, Inject, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';

@Component({
    selector: 'exchange-rate',
    standalone: true,
    imports: [
      MatDialogModule,
      MatButtonModule,
      MatListModule
    ],
    templateUrl: './confirmation-dialog.component.html',
  })

  export class ConfirmationDialogComponent {
    constructor(@Inject(MAT_DIALOG_DATA) public data: any, public dialogRef: MatDialogRef<ConfirmationDialogComponent>) {
    }
  }

