import { Component, Inject, ViewChild, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import {MatFormField} from "@angular/material/form-field";
import {MatIcon} from "@angular/material/icon";
import {MatInput} from "@angular/material/input";
import { MatFormFieldModule } from '@angular/material/form-field';
import {FormControl, ReactiveFormsModule, Validators} from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import {MatButtonToggleModule} from '@angular/material/button-toggle';


@Component({
    selector: 'exchange-rate',
    standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatListModule,
    MatFormField,
    MatIcon,
    MatInput,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonToggleModule,
    MatButton
  ],
    templateUrl: './confirmation-dialog.component.html',
  })

  export class ConfirmationDialogComponent {
  hideSingleSelectionIndicator = signal(true);
  selectedValue = 'cash';
    constructor(@Inject(MAT_DIALOG_DATA) public data: any, public dialogRef: MatDialogRef<ConfirmationDialogComponent>) {
    }

  setType(event: any) {
      this.selectedValue = event.value;
  }
    amount = new FormControl(Validators.required);
    description = new FormControl(this.data?.description ? this.data?.description : '');
    password = new FormControl(Validators.required);
  }

