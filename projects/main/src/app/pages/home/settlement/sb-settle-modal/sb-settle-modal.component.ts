import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Market, UnSettledBet } from '../sb-unsettled-markets/sb-unsettled-markets.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../material.module';
import { ApiService } from '../../../../../../../shared/src/lib/services/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';


@Component({
  selector: 'app-settle-modal',
  standalone: true,
  imports: [


    ReactiveFormsModule,
    MatInputModule,
    MaterialModule,
    CommonModule,
    MatInputModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelect,
    ReactiveFormsModule
  ],
  templateUrl: './sb-settle-modal.component.html',
  styleUrl: './sb-settle-modal.component.scss'
})

export class SettleModalComponent {

  constructor(
    private apiService: ApiService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<SettleModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      unSettledBet: UnSettledBet, market: Market, settleMany: boolean,
      setVoid?: (isDone?: boolean) => void;
    }
  ) { }

  settleControl = new FormControl('');

  passwordControl = new FormControl('');
  invalidPassword = false



  onClose(): void {
    this.dialogRef.close();
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  async settledBet() {





    const { market, unSettledBet, settleMany } = this.data;

    if (settleMany && this.data.setVoid) {
      const isValid = await this.checkUser();
      if (!isValid)
        this.snackBar.open('Invalid password', 'Close', { duration: 3000 });
      this.dialogRef.close(true);
      return this.data.setVoid(isValid)
    }

    else if (settleMany) {
      const isValid = await this.checkUser();
      if (!isValid) {
        this.snackBar.open('Invalid password', 'Close', { duration: 3000 });
        return;
      }
    }

    const CLOSED_TIME = new Date().toISOString();
    let RESULT = settleMany ? {} : 'LOST';

    const OUTCOME = this.settleControl.getRawValue();
    if (!OUTCOME) {
      return this.dialogRef.close(true);
    }

    if (!settleMany) {
      if (OUTCOME == '-1') {
        RESULT = 'VOIDED';
      } else if (unSettledBet.BETTING_TYPE == 'ODDS') {
        if (OUTCOME == unSettledBet.SELECTION_ID.toString()) {
          RESULT = 'WON';
        }
      } else if (unSettledBet.BETTING_TYPE == 'LINE') {
        if (Number(OUTCOME) >= Number(unSettledBet.ODDS)) {
          RESULT = 'WON';
        }
      }
    }

    this.apiService.send2ServerRelative(
      `${settleMany ? 'settle_events' : 'sb_placebet/status/settle_bet'}`,
      true,
      {
        ID: unSettledBet.ID,
        RESULT,
        PROVIDER: unSettledBet.PROVIDER,
        ...(settleMany
          ? {
            EVENT_ID: market.EVENTID,
            MARKET_ID: market.MARKETID,
            SELECTION_ID: unSettledBet.SELECTION_ID,
            PROVIDER_ID: unSettledBet.PROVIDER_ID,
            PROVIDER: 'SB',
            CLOSED_TIME,
            RESULT: { OUTCOME },
            OUTCOME,
            BETTING_TYPE: unSettledBet.BETTING_TYPE
          }
          : {})
      }
    ).subscribe({
      next: (data) => {
        if (data.status === 'ok') {
          this.updateSettlement();
          this.snackBar.open(
            `Bet ${OUTCOME == '-1' ? 'Voided' : 'settled'} successfully!`,
            'Close',
            { duration: 3000 }
          );
          this.dialogRef.close(true);
        } else {
          this.snackBar.open('Please try again.', 'Close', { duration: 3000 });
        }
      },
      error: () => {
        this.snackBar.open('Please try again.', 'Close', { duration: 3000 });
      }
    });
  }



  updateSettlement() {
    this.apiService.send2ServerRelative(
      `update_settlement_sb`,
      true,
      {}
    ).subscribe({
      error: (err: any) => {
        console.error(err)
      }
    });
  }

  async checkUser() {
    try {
      const data: any = await firstValueFrom(
        this.apiService.send2ServerRelative('auth/admin_login_v2', true, {
          USERNAME: this.apiService.getUserData().NAME,
          PASSWORD: this.passwordControl.value,
          COUNTRY_CODE: localStorage.getItem('countryCode'),
          DOMAIN_NAME: this.apiService.getDomainName()
        })
      );
      return !!data.access_token;
    } catch {
      return false;
    }
  }







}

