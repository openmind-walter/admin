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
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {MatProgressSpinner} from "@angular/material/progress-spinner";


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
        MatButton,
        MatProgressSpinner
    ],
    templateUrl: './confirmation-dialog.component.html',
  })

  export class ConfirmationDialogComponent {
  hideSingleSelectionIndicator = signal(true);
  selectedValue = 'cash';
  isCredit= false;
  errorMessage: string;
  isLoadingResults = false;
    constructor(@Inject(MAT_DIALOG_DATA) public data: any, public dialogRef: MatDialogRef<ConfirmationDialogComponent>) {
    }

  switchTab(value: string) {
      if (value === 'credit') {
        this.isCredit = true;
        this.selectedValue = 'credit';
      } else {
        this.isCredit = false;
        this.selectedValue = 'cash';
      }
  }

  transferFG = new FormGroup({
    amount: new FormControl('', Validators.required),
    description : new FormControl(this.data?.description ? this.data?.description : ''),
    password : new FormControl('', Validators.required)
  })


  performAction() {
      if (this.transferFG.valid) {
        this.isLoadingResults = true;
        let data = this.transferFG.value;
        this.data.onAction(data.amount, data.description, data.password, this.selectedValue)
      }

  }

  clear() {
      this.errorMessage = '';
      this.isLoadingResults = false;
  }
  }

