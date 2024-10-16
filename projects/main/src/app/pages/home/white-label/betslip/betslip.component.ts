import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
  ],
  providers: [ApiService],
  templateUrl: './betslip.component.html'
})
export class BetslipComponent implements OnInit {
  
  betForm: FormGroup;
  quickBetAmounts = [5, 10, 20, 50, 100, 200, 500];
  selectedStake: number | null = null;
  isEditing: boolean = false;
  editedIndex: number | null = null;
  previousQuickBetAmounts: number[] = [];
  setAsDefault: boolean = false;
  isDefaultStakeSelected: boolean = false;
   id: number | null ;

  constructor(
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.betForm = this.fb.group({
      ID: [null],
      whatIfFigure: ['enable'],
      cashOut: ['enable'],
      flashOnPriceChange: ['enable'],
      appearance: ['oneClick'],
      defaultStake: [null],
      quickBetAmounts: [[]]
    });

    this.setInitialQuickBetAmount();
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
     this.id = idParam ? +idParam : null;
      console.log("route id" + this.id);
      if (this.id) {
        this.apiService.send2ServerRelative(`white_label/get_bet_configuration?ID=${this.id}`)
          .subscribe(data => {
            if (data.status === 'ok' && data.result.length > 0) {
              const betSlipData = data.result[0].BETSLIP;

              this.betForm.patchValue({
                ID: this.id,
                whatIfFigure: betSlipData.betSlipSettings?.whatIfFigure || this.betForm.value.whatIfFigure,
                cashOut: betSlipData.betSlipSettings?.cashOut || this.betForm.value.cashOut,
                flashOnPriceChange: betSlipData.betSlipSettings?.flashOnPriceChange || this.betForm.value.flashOnPriceChange,
                appearance: betSlipData.betSlipSettings?.appearance || this.betForm.value.appearance,
                defaultStake: betSlipData.betSlipSettings?.defaultStake || this.betForm.value.defaultStake,
              });
              this.quickBetAmounts = betSlipData.quickBetAmounts || this.quickBetAmounts;

              this.selectedStake = this.betForm.value.defaultStake;
              this.isDefaultStakeSelected = betSlipData.betSlipSettings?.defaultStake !== null && betSlipData.betSlipSettings?.defaultStake !== undefined;
            } else {
              this.setInitialQuickBetAmount();
            }
          }, error => {
            console.error('Error fetching bet configuration:', error);
            this.setInitialQuickBetAmount();
          });
      }
    });
  }

  setInitialQuickBetAmount() {
    const defaultStake = this.betForm.get('defaultStake')?.value;
    if (defaultStake && this.quickBetAmounts.includes(defaultStake)) {
      this.selectedStake = defaultStake;
      this.betForm.patchValue({ quickBetAmounts: [defaultStake] });
    }
  }

  selectStake(amount: number) {
    this.selectedStake = amount;
    if (this.isDefaultStakeSelected) {
      this.betForm.patchValue({ defaultStake: amount });
    }
    this.betForm.patchValue({ quickBetAmounts: this.quickBetAmounts });
  }

  onCheckboxChange(event: any) {
    this.isDefaultStakeSelected = event.checked;
    if (!this.isDefaultStakeSelected) {
      this.betForm.patchValue({ defaultStake: null });
    }
  }

  toggleEditMode() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.previousQuickBetAmounts = [...this.quickBetAmounts];
    } else {
      this.editedIndex = null;
    }
  }

  makeEditable(event: MouseEvent, index: number) {
    this.editedIndex = index;
  }

  updateEditedStake(index: number, event: FocusEvent) {
    const newValue = Number((event.target as HTMLButtonElement).innerText);
    if (!isNaN(newValue) && newValue > 0) {
      this.quickBetAmounts[index] = newValue;
      this.betForm.patchValue({ quickBetAmounts: [...this.quickBetAmounts] });
    }
    this.isEditing = false;
    this.editedIndex = null;
  }

  onSubmit() {
    if (this.betForm.valid) {
      const data = {
        ID: this.id,
        BETSLIP: {
          quickBetAmounts: this.quickBetAmounts,
          betSlipSettings: {
            whatIfFigure: this.betForm.value.whatIfFigure,
            cashOut: this.betForm.value.cashOut,
            flashOnPriceChange: this.betForm.value.flashOnPriceChange,
            appearance: this.betForm.value.appearance,
            defaultStake: this.betForm.value.defaultStake,
          }
        }
      };

      let response = this.apiService.send2ServerRelative('white_label/update_bet_configuration', true, data);
      response.subscribe(data => {
        if (data.status === 'ok') {
          console.log('Bet slip configuration submitted successfully:', data);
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
