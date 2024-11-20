import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
  ValidationErrors,
  ValidatorFn,
  AbstractControl
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ApiService } from '../../../../../../../shared/src/lib/services/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {MatError, MatFormField, MatLabel} from "@angular/material/form-field";

@Component({
  selector: 'app-bet-configuration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatRadioModule,
    MatCardModule,
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    RouterLink,
    FormsModule,
    MatCheckboxModule,
    MatLabel,
    MatError,
    MatFormField,
  ],
  providers: [ApiService],
  templateUrl: './betslip.component.html'
})
export class BetslipComponent implements OnInit {

  requestEp = 'white_label';
  stakeForm: FormGroup;
  quickBetAmounts: string[] = [];
  defaultStakes = ["5", "10", "20", "50", "100", "200", "500"];
  SHORT_NUMBER_SUFFIXES: { [key: string]: number } = {
    K: 1e3,  // 1,000
    M: 1e6,  // 1,000,000
    B: 1e9,  // 1,000,000,000
    T: 1e12  // 1,000,000,000,000
  };
  isEditingStake = false;
  currentStake :string;
  id: number | null ;

  constructor(
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.stakeForm = this.fb.group({
      stakes: this.fb.array([], this.ascendingOrderValidator()),
      flashOnPriceChange: ['enable'],
      defaultStake: [null],
      quickBetAmounts: [[]]
    },);
  }

ascendingOrderValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    let stakes: string[] = control.value;
    const regex = new RegExp(/^[0-9]*(\.[0-9]*)?[KMBT]?$/, 'i');
    for (let i = 0; i < stakes.length; i++) {
      // Check for forbidden characters
      if (!regex.test(stakes[i])) {
        return { 'forbiddenValue': true };
      }
      let currentValue = this.getNumericValue(stakes[i]);
      if (currentValue != null && currentValue <= 0) {
        return { 'minimumStake': true };
      }

      let firstValue = this.getNumericValue(stakes[0]);
      if (currentValue != null && firstValue != null && firstValue > currentValue) {
        return { 'minFirstValue': true };
      }

    }
    return null; // Return null if valid
  };
}
  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
     this.id = idParam ? +idParam : null;
      if (this.id) {
        this.apiService.send2ServerRelative(`${this.requestEp}/get_bet_configuration?ID=${this.id}`)
          .subscribe(data => {
            if (data.status === 'ok' && data.result.length > 0) {
              const betSlipData = data.result[0].BETSLIP;

              this.stakeForm.patchValue({
                flashOnPriceChange: betSlipData?.betSlipSettings?.flashOnPriceChange || this.stakeForm.value.flashOnPriceChange,
                defaultStake: betSlipData?.betSlipSettings?.defaultStake || this.stakeForm.value.defaultStake,
              });
              this.quickBetAmounts = betSlipData?.quickBetAmounts || this.defaultStakes;
              this.initializeStakes();
            } else {
              this.initializeStakes();
            }
          }, error => {
            this.initializeStakes();
          });
      }
    });
  }

   initializeStakes() {
    const stakesFormArray = this.stakeForm.get('stakes') as FormArray;
    this.quickBetAmounts.forEach(item => {
      stakesFormArray.push(this.fb.control(item, Validators.required));
    });
  }

  onSubmit() {
    let formValues = this.stakeForm.value;
    if (this.stakeForm.valid) {
      const data = {
        ID: this.id,
        BETSLIP: {
          quickBetAmounts: formValues.stakes,
          betSlipSettings: {
            flashOnPriceChange: formValues.flashOnPriceChange,
            defaultStake: formValues.defaultStake,
          }
        }
      };

      let response = this.apiService.send2ServerRelative('white_label/update_bet_configuration', true, data);
      response.subscribe(data => {
        if (data.status === 'ok') {
          this.openSnackBar('Bet slip submitted successfully!', 'Close');
          setTimeout(() => {
            this.router.navigate(['/home/white-label']);
          }, 500);
        } else {
          console.log('Error:', data.message);
          this.openSnackBar('Error: ' + data.message, 'Close');
        }
      });
    }
  }

  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, {
      duration: 1000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }

  getNumericValue(value: string | number ) {
    const stringValue = value.toString();

    // Check if it's a valid number and return immediately
    const numericValue = +value;
    if (!isNaN(numericValue) && stringValue.trim() !== '') {
      return numericValue;
    }

    const regex = /^([\d.]+)([KMBT]?)$/i;
    const match = stringValue.match(regex);

    if (!match) {
      return null;
    }

    const baseValue = parseFloat(match[1]);
    const suffix = match[2].toUpperCase();

    // If there is no suffix, return the parsed number
    if (!suffix) {
      return baseValue;
    }

    const suffixValue = this.SHORT_NUMBER_SUFFIXES[suffix];
    if (suffixValue == null) {
      return null;
    }

    return baseValue * suffixValue;
  }
}
