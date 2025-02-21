import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { ApiService, } from '../../../../../../shared/src/lib/services/api.service';
import { MatButton } from '@angular/material/button';
import { animate, state, style, transition, trigger } from "@angular/animations";
import { MAT_DIALOG_DATA, MatDialogContent, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { format, fromUnixTime, parseISO } from 'date-fns';
import { BetInfos } from '../bet-info/bet-info.component';

import { MaterialModule } from '../../../material.module';

@Component({
  selector: 'sb-bet-check',
  standalone: true,
  imports: [
    MatDialogContent,
    MatIcon,
    MatButton,
    CommonModule,
    MaterialModule,
  ],
  providers: [ApiService],
  templateUrl: './sb-bet-check.component.html',
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition(
        'expanded <=> collapsed',
        animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
      ),
    ]),
  ],
  styles: [`


.close-icon {
  font-size: 1.5rem;

  cursor: pointer;
  color: #666;
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  transition: color 0.2s;

  &:hover {
    color: #000;
  }
}

.modal-header {

  padding: 0px 15px; 

 
}

.horizontal-line {
  border: none;
  height: 1px;
  background-color: #ddd;
  margin: 0;
}

.modal-content {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 15px;
  padding-top: 5px; 
  background: #f9f9f9;
}




.section {
  flex: 1;
}

.divider {
  width: 1px;
  background-color: #ddd;
  height: auto;
  margin: 10px 15px;
}

.not-settled {
  color:rgb(143, 133, 133);
  font-weight: bold;
}


.bet-details {
  list-style: none;
  padding: 0;
  margin: 0;
}

.bet-details li {
  padding: 5px 0;
  border-bottom: 1px solid #eee; 
  display: flex;
  justify-content: space-between;
}

.bet-details li:last-child {
  border-bottom: none;
}

.bet-details strong {
  color: #333;
}

.slightly-emphasized {
  font-weight: 500; 
  color: #333; 
}


`]
})

export class SbBetCheckComponent implements OnInit, OnDestroy {
  eventsResult!: EventsResult | null;
  sbResult!: any | null;
  isLoadingResults = true;

  constructor(
    public dialogRef: MatDialogRef<SbBetCheckComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BetInfos,
    private apiService: ApiService
  ) { }

  ngOnInit(): void {
    this.getSbMarketSettlement(this.data.PROVIDER_ID, this.data.MARKET_ID, this.data.SELECTION_ID);
  }

  close(): void {
    this.eventsResult = null;
    this.dialogRef.close();
  }

  getSbMarketSettlement(provider_id: string, market_id: string, selection_id: number) {
    if (!provider_id || !market_id || !selection_id) {
      this.isLoadingResults = false;
      return;
    }

    this.apiService.send2ServerRelative(`events_result/${provider_id}/${market_id}/${selection_id}`, false)
      .subscribe((data: any) => {
        if (data.status === 'ok' && data?.result?.length > 0) {
          const eventresult = { ...data.result[0] } as Partial<EventsResult>;
          const created_at = eventresult?.RESULT?.created_at
            ? format(fromUnixTime(eventresult.RESULT.created_at), "yyyy-MM-dd HH:mm:ss")
            : eventresult.CREATED_ON
              ? format(parseISO(eventresult.CREATED_ON), "yyyy-MM-dd HH:mm:ss")
              : "";

          this.sbResult = created_at
            ? { ...eventresult?.RESULT, created_at }
            : eventresult?.RESULT;
          this.eventsResult = eventresult as EventsResult;

        }
        this.isLoadingResults = false;
      });
  }

  ngOnDestroy(): void {
    this.eventsResult = null;
  }
}


interface EventsResult {
  ID: number;
  EVENT_ID: string;
  closed_time: string;
  market_id: string;
  RESULT: any;
  POVIDER: 'BF' | 'SB';
  BOOKMAKER_ID: string;
  CREATED_ON: string
}

