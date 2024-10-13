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
    FormsModule, // Add FormsModule here
    MatCheckboxModule,
  ],
  providers: [ApiService],
  templateUrl: './betslip.component.html',
  styleUrls: ['./betslip.component.scss']
})
export class BetslipComponent implements OnInit {
  
  betForm: FormGroup;
  quickBetAmounts = [5, 10, 20, 50, 100, 200, 500];
  selectedStake: number | null = null;
  isEditing: boolean = false; // Track editing state
  editedIndex: number | null = null; // Track which index is being edited
  previousQuickBetAmounts: number[] = [];
  setAsDefault: boolean = false; // To store previous values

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
      quickBetAmounts: [[]] // Initialize as an empty array
    });

    // Initialize quickBetAmounts based on defaultStake
    this.setInitialQuickBetAmount();
  }

  ngOnInit() {
    
    // Extract the ID from the route
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id'); // Get the ID parameter
      const id = idParam ? +idParam : null; // Convert to number or set to null
 console.log("route id"+ id)
      // Retrieve the bet configuration data from the API
      if (id) {
        this.apiService.send2ServerRelative(`white_label/get_bet_configuration?ID=${id}`)
          .subscribe(data => {
            if (data.status === 'ok' && data.result.length > 0) {
              const betSlipData = data.result[0].BETSLIP;

              // Patch values with API response or fall back to defaults
              this.betForm.patchValue({
                ID: id,
                whatIfFigure: betSlipData.betSlipSettings?.whatIfFigure || this.betForm.value.whatIfFigure,
                cashOut: betSlipData.betSlipSettings?.cashOut || this.betForm.value.cashOut,
                flashOnPriceChange: betSlipData.betSlipSettings?.flashOnPriceChange || this.betForm.value.flashOnPriceChange,
                appearance: betSlipData.betSlipSettings?.appearance || this.betForm.value.appearance,
                defaultStake: betSlipData.betSlipSettings?.defaultStake || this.betForm.value.defaultStake,
              });
              this.quickBetAmounts = betSlipData.quickBetAmounts || this.quickBetAmounts; // Fallback to default values if needed

              this.selectedStake = this.betForm.value.defaultStake;
              this.setAsDefault = betSlipData.betSlipSettings?.defaultStake !== null && betSlipData.betSlipSettings?.defaultStake !== undefined;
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

  // Method to set initial quickBetAmounts based on defaultStake
  setInitialQuickBetAmount() {
    const defaultStake = this.betForm.get('defaultStake')?.value;
    if (defaultStake && this.quickBetAmounts.includes(defaultStake)) {
      this.selectedStake = defaultStake; // Set the selected stake
      this.betForm.patchValue({ quickBetAmounts: [defaultStake] }); // Set quickBetAmounts to defaultStake
    }
  }

  selectStake(amount: number) {
    this.selectedStake = amount; // Store the selected stake

    // Update defaultStake only if the checkbox is checked
    if (this.setAsDefault) {
      this.betForm.patchValue({ defaultStake: amount }); // Update defaultStake
    }
    
    // Do not update quickBetAmounts here to retain previous values
    this.betForm.patchValue({ quickBetAmounts: this.quickBetAmounts }); // Optionally keep this line to show the updated stake in the UI
  }
  onCheckboxChange(event: any) {
    this.setAsDefault = event.checked;
    if (!this.setAsDefault) {
      this.betForm.patchValue({ defaultStake: null });
    }
  }
  // Method to toggle edit mode
  toggleEditMode() {
    this.isEditing = !this.isEditing;

    if (this.isEditing) {
      // When entering edit mode, store the current amounts
      this.previousQuickBetAmounts = [...this.quickBetAmounts];
    } else {
      // If exiting edit mode, reset editedIndex
      this.editedIndex = null; // Reset edited index when exiting
    }
  }

  // Method to handle editing on double click
  makeEditable(event: MouseEvent, index: number) {
    this.editedIndex = index; // Set the current index being edited
  }

  // Method to update the stake amount
  updateEditedStake(index: number, event: FocusEvent) {
    const newValue = Number((event.target as HTMLButtonElement).innerText);
    if (!isNaN(newValue) && newValue > 0) {
      this.quickBetAmounts[index] = newValue; // Update the array with the new value
      this.betForm.patchValue({ quickBetAmounts: [...this.quickBetAmounts] });
     
    }
    this.isEditing = false; // Exit edit mode
    this.editedIndex = null; // Reset edited index
  }

  // Method to handle form submission
  onSubmit() {
    if (this.betForm.valid) {
      const data = {
        ID: this.betForm.value.ID,
        BETSLIP: {
          quickBetAmounts: this.quickBetAmounts, // Use the potentially edited array
          betSlipSettings: {
            whatIfFigure: this.betForm.value.whatIfFigure,
            cashOut: this.betForm.value.cashOut,
            flashOnPriceChange: this.betForm.value.flashOnPriceChange,
            appearance: this.betForm.value.appearance,
            defaultStake: this.betForm.value.defaultStake, // Use the updated defaultStake
          }
        }
      };

      let response = this.apiService.send2ServerRelative('white_label/update_bet_configuration', true, data);
      response.subscribe(data => {
        if (data.status === 'ok') {
          console.log('Bet slip configuration submitted successfully:', data);
          this.openSnackBar('Bet slip submitted successfully!', 'Close'); // Show snackbar
          setTimeout(() => {
            this.router.navigate(['/home/white-label']); // Navigate to /home/white-label after 2 seconds
          }, 500); // Navigate after 2 seconds
        } else {
          console.log('Error:', data.message);
          this.openSnackBar('Error: ' + data.message, 'Close'); // Show error snackbar
        }
      });
    }
  }

  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, {
      duration: 3000, // Duration of snackbar
      horizontalPosition: 'center', // Horizontal position
      verticalPosition: 'top', // Vertical position
    });
  }
}
