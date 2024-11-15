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
import {MatLabel} from "@angular/material/form-field";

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
    ],
  providers: [ApiService],
  templateUrl: './betslip.component.html'
})
export class BetslipComponent implements OnInit {

  requestEp = 'white_label';
  betForm: FormGroup;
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
    this.betForm = this.fb.group({
      stakes: this.fb.array([]),
      flashOnPriceChange: ['enable'],
      defaultStake: [null],
      quickBetAmounts: [[]]
    }, {validators: this.quickBetValueValidator(0)});

    // this.setInitialQuickBetAmount();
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

              this.betForm.patchValue({
                flashOnPriceChange: betSlipData?.betSlipSettings?.flashOnPriceChange || this.betForm.value.flashOnPriceChange,
                defaultStake: betSlipData?.betSlipSettings?.defaultStake || this.betForm.value.defaultStake,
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
    const stakesFormArray = this.betForm.get('stakes') as FormArray;
    this.quickBetAmounts.forEach(item => {
      stakesFormArray.push(this.fb.control(item, Validators.required)); // Create a FormControl for each amount
    });
  }

  quickBetValueValidator(minimumValue: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const formArray = control as FormArray;
      const errors: ValidationErrors = {};

      if (!formArray || formArray.length === 0) {
        return null; // No validation if the FormArray is empty
      }

      // Validate the first control value
      const firstValue = formArray.controls[0]?.value;
      if (firstValue < minimumValue) {
        errors['minValueRequirement'] = true;
      }

      const controls = formArray.controls;

      for (let i = 0; i < controls.length; i++) {
        const currentControl = controls[i];
        const currentValue = currentControl.value;

        // Check against the left neighbor for strict inequality
        if (i > 0) {
          const leftValue = +controls[i - 1].value;
          if (currentValue <= leftValue) {
            errors["lessThanOrEqualLeft"] = true;
          }
        }

        // Check against the right neighbor for strict inequality
        if (i < controls.length - 1) {
          const rightValue = +controls[i + 1].value;
          if (currentValue >= rightValue) {
            errors["greaterThanOrEqualRight"] = true;
          }
        }

        // Apply errors to the current control if there are any, otherwise clear errors
        if (Object.keys(errors).length > 0) {
          currentControl.setErrors(errors);
        } else {
          currentControl.setErrors(null);
        }
      }

      return errors; // Valid
    };
  }

  onSubmit() {
    let formValues = this.betForm.value;
    if (this.betForm.valid) {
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
