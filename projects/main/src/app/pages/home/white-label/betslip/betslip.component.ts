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
  quickBetAmounts = [];
  defaultStakes = [5, 10, 20, 50, 100, 200, 500];

  isEditingStake = false;
  currentStake :number;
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
    const stakes: number[] = control.value;

    if (stakes[0] <= 0) {
      return { 'minimumStake': true };
    }
    for (let i = 1; i < stakes.length; i++) {
      if (stakes[i] <= stakes[i - 1]) {
        return { 'notInAscendingOrder': true };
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

  private initializeStakes() {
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
}
