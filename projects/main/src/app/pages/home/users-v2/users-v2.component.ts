import {AfterViewInit, Component, inject, OnInit, ViewChild} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {firstValueFrom, merge, Observable, of, of as observableOf} from 'rxjs';
import {catchError, map, startWith, switchMap} from 'rxjs/operators';
import {ApiResponse, ApiService} from '../../../../../../shared/src/lib/services/api.service';
import {Router, RouterLink} from '@angular/router';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatCardModule} from '@angular/material/card';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {TablerIconsModule} from 'angular-tabler-icons';
import {MaterialModule} from '../../../material.module';

import {MatDialog, MatDialogRef,} from '@angular/material/dialog';
import {ConfirmationDialogComponent} from '../../dialog/confirmation-dialog.component';
import {DecimalPipe, NgIf} from "@angular/common";
import {pageSizeOptions} from '../../../../../../shared/src/lib/utils/common';
import {DetailsComponent} from "../dashboard/details/details.component";
import {EventService} from "../../../../../../shared/src/lib/services/event.service";
import {SnackbarService} from "../../../../../../shared/src/lib/services/snackbar.service";

@Component({
  selector: 'users-v2',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    MaterialModule,
    TablerIconsModule,
    RouterLink,
    DecimalPipe,
    DetailsComponent,
    NgIf
  ],

  providers: [ApiService],
  templateUrl: './users-v2.component.html',
})
export class UsersV2Component implements OnInit, AfterViewInit {

  requestEP = 'users';
  optimizedEP = 'users/optimized';
  walletEP = 'wallet';
  displayedColumns: string[] = ['name', 'role_name','parent' ,'credit_deposit', 'cash_deposit', 'total_deposit', 'withdrawal', 'betting_pnl', 'balance', 'exposure', 'available_balance', 'deposit', 'action'];
  data: User[] = [];
  hiddenData: User[] = [];
  uData: any;
  userId: any;
  loggedInUser: any;
  accountType: string;
  selectedTab = new FormControl('active');
  selectedParent = new FormControl('');
  parents: User[] = [];
  parentUser: ParentUser = {ID: '', ROLE_NAME: '', CURRENCY_SYMBOL: '', BALANCE: 0, WALLET_ID: 0}
  canAddNewUser = true;
  isSearchResult = false;
  // searchParam = new FormControl('');
  isActiveUsers = true;
  downLineData = {TOTAL_BALANCE: 0, TOTAL_EXPOSURE: 0, TOTAL_BETTING_PNL: 0, TOTAL_WITHDRAWAL: 0};
  funds: Fund = {FUNDS_TO_CHILDREN: 0, FUNDS_FROM_CHILDREN: 0, FUNDS_FROM_PARENT_CASH: 0, FUNDS_FROM_PARENT_CREDIT: 0, FUNDS_TO_PARENT: 0};
  netPL = 0;
  title = '';
  titleOne = '';
  isDialogOpen = false;
  transferBalance = 0;

  transferFG = new FormGroup({
    amount: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
    type: new FormControl('', [Validators.required])
  })

  error: boolean = false;
  errorMsg: string;
  selectedRow: string;

  //Get this from client side
  maxLength = 100;
  resultsLength = 20;
  itemsPerPage = 10;
  isLoadingResults = true;
  isRateLimitReached = false;
  shouldStick = false;
  protected readonly pageSizeOptions = pageSizeOptions;
  snackbar = inject(SnackbarService);
  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);
  dialogRef: MatDialogRef<ConfirmationDialogComponent> | null;
  searchParam: string | null = null;
  disableD = false;
  disableW = false;

  // tslint:disable-next-line - Disables all
  constructor(private apiService: ApiService, private dialog: MatDialog, private router: Router, private eventService: EventService) {

    eventService.searchEvent.subscribe(value => {
      if (value) {
        this.search(value);
      } else {
        this.refreshData();
        this.isSearchResult = false;
      }
    })

  }


  ngOnInit(): void {
    let u = this.apiService.getUserData();
    this.uData = u;
    this.userId = this.uData.ROLE == 'operator'? this.uData.PARENT_ID : this.uData.ID;
    // this.userId = u.ID;
    this.accountType = this.checkAccountType(u.ROLE);
    this.getParentUserDetail(this.userId);
    this.getFunds();
    this.getNetPL();
    this.getLoggedInUserDetail();
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    this.disableD = !this.uData.PERMISSIONS.includes('depositTransaction');
    this.disableW = !this.uData.PERMISSIONS.includes('withdrawalTransaction');
  }

  ngAfterViewInit(): void {
    console.log('INIT');
    // If the user changes the sort order, reset back to the first page.
    this.sort.sortChange.subscribe(() => {
      this.paginator.pageIndex = 0;
    });
    this.paginator.page.subscribe(() => {
      this.itemsPerPage = this.paginator.pageSize;
    });
    this.refreshData();
    this.getDownlineBalance();
  }

  reload(id: string, name: string, role: string) {
    this.userId = id;
    this.canAddNewUser = false;
    this.accountType = this.checkAccountType(role);
    this.refreshData();
    this.getParentUserDetail(id);
    this.getDownlineBalance();
    this.getFunds();

    //   set selected parent id globally
    if (id !== this.uData.ID) {
      localStorage.setItem('userId', id);
      localStorage.setItem('userName', name);
      localStorage.setItem('userRole', role);
      if (this.uData.ROLE !== 'super_admin' && !this.uData.PERMISSIONS.includes('depositTransaction'))
      {
        this.disableD = true;
      }

      if (this.uData.ROLE !== 'super_admin' && !this.uData.PERMISSIONS.includes('withdrawalTransaction'))
      {
        this.disableW = true;
      }


    } else {
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('userRole');

      this.disableD = !this.uData.PERMISSIONS.includes('depositTransaction');
      this.disableW = !this.uData.PERMISSIONS.includes('withdrawalTransaction');


    }
  }

  checkAccountType(role: string) {
    let type;
    switch (role) {
      case 'super_admin':
        type = "Admin Accounts";
        this.titleOne = 'ADMINS';
        break;
      case 'admin':
        type = "Super Master Accounts";
        this.title = 'SUPER ADMIN';
        this.titleOne = 'SUPER MASTERS';
        break;
      case 'super_master':
        type = "Master Accounts";
        this.title = 'ADMIN';
        this.titleOne = 'MASTERS';
        break;
      default:
        type = "Sub Accounts";
        this.title = 'SUPER MASTER';
        this.titleOne = 'SUB ACCOUNTS';
    }

    return type;

  }

  switchTab(value: string) {
    if (value == 'hidden') {
      this.isActiveUsers = false;
      this.data = this.hiddenData;
      this.resultsLength = this.hiddenData.length;
    } else {
      this.isActiveUsers = true;
      this.refreshData();
    }
  }

  getLoggedInUserDetail() {
    let id = this.uData.ROLE == 'operator'? this.uData.PARENT_ID : this.uData.ID;
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/get/${id}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.loggedInUser = data.result[0];
      }
    });
  }

  getParentUserDetail(id: string) {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/get/${id}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let user = data.result[0];
        this.parentUser = user;
        this.parents = [...this.parents, user];
        this.selectedParent.setValue(user.ID);
      }
    });
  }

  setLocalStorage(id: string, name: string, role: string) {
    localStorage.setItem('userId', id);
    localStorage.setItem('userName', name);
    localStorage.setItem('userRole', role);
  }

  updateParentDetails(id: string) {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/get/${id}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let user = data.result[0];
        this.parentUser = user;
        this.accountType = this.checkAccountType(user.ROLE_NAME);
        this.selectedTab.setValue('active');

        this.parents = this.parents.slice(0, (this.parents.findIndex(item => item.ID == id)) + 1);

        if (this.uData.ID == id) {
          this.canAddNewUser = true;
        }

        //   set selected parent id globally
        if (id !== this.uData.ID) {
          localStorage.setItem('userId', id);
          localStorage.setItem('userName', user.NAME);
        } else {
          localStorage.removeItem('userId');
          localStorage.removeItem('userName');
        }
      }
    });
  }

  updateParentAfterTransfer() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/get/${this.userId}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let user = data.result[0];
        this.parentUser = user;

        let index = this.parents.findIndex(item => item.ID == this.userId);
        this.parents[index] = user;
      }
    })
  }

  switchParent(uID: any) {
    // let uID = this.selectedParent.value;

    if (uID == this.uData.ID && this.uData.ROLE == 'operator') {
      this.userId = this.uData.PARENT_ID;
    } else {
      this.userId = uID;
    }

    this.updateParentDetails(this.userId);
    this.refreshData();
    this.isActiveUsers = true;
    this.disableD = this.uData.ID != this.userId && this.uData.ROLE !== 'super_admin' && !this.uData.PERMISSIONS.includes('depositTransaction');
    this.disableW = this.uData.ID != this.userId && this.uData.ROLE !== 'super_admin' && !this.uData.PERMISSIONS.includes('withdrawalTransaction');


  }

  isLastIndex(index: number): boolean {
    return index === this.parents.length - 1;
  }

  setSelectedRow(userId: string) {
    this.selectedRow = userId;
    this.error = false;
    this.errorMsg = '';
  }

  fetchAccount() {
    //add is_hidden no to the query
    this.maxLength = 100;
    this.apiService
      .send2ServerRelative(`${this.optimizedEP}/count/${this.userId}`)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.maxLength = data.result[0]['COUNT'];
          this.resultsLength = this.maxLength;
        }
      });
  }

  async refreshData() {
    this.fetchAccount();
    merge(this.sort.sortChange, this.paginator.page)
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          // tslint:disable-next-line - Disables all
          return this.fetch(
            this.optimizedEP + '/',
            this.sort.active,
            this.sort.direction,
            this.paginator.pageIndex
          );
        }),
        map((data) => {
          // Flip flag to show that loading has finished.
          this.isLoadingResults = false;
          this.isRateLimitReached = false;
          this.shouldStick = true;
          // this.resultsLength = data.result.length;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        })
      )
      .subscribe((data) => {
        this.data = data.filter(d => !d.IS_HIDDEN && d.ROLE_NAME !== 'operator');
        this.hiddenData = data.filter(d => d.IS_HIDDEN);
        this.isLoadingResults = false;
        this.shouldStick = true;

      });
  }

  fetch(
    url: string,
    sort: string,
    order: string,
    page: number
  ): Observable<ApiResponse> {
    let ep = `${url}${this.userId}/${page}/${this.itemsPerPage}/${sort}/${order}`;
    return this.apiService.send2ServerRelative(ep);
  }

  getDownlineBalance() {
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/get_downline_balance/${this.userId}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.downLineData = data.result[0];
      }
    });
  }

  getFunds() {
    let resp = this.apiService.send2ServerRelative(
      `users/summary_report/${this.userId}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.funds = data.result[0];
      }
    });
  }

  getNetPL() {
    let resp = this.apiService.send2ServerRelative(
      `users/get_net_pl/${this.userId}`
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.netPL = data.result[0]['NET_PL'];
      }
    });
  }

  async search(param: any) {
    this.isLoadingResults = true;
    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/search/${this.userId}/${param}`
    );
    resp.subscribe({
      next: data => {
        if (data.status == 'ok') {
          this.data = data.result;
          this.resultsLength = data.result.length;
          this.isSearchResult = true;
          this.isLoadingResults = false;
        } else {
          this.data = [];
          this.isLoadingResults = false;
        }
      },
      error: data => {
        this.data = [];
        this.isLoadingResults = false;

      }
    });
  }



  get totalCashDeposit(): number {
     return this.data.map(item => Number(item.CASH_DEPOSIT)).reduce((a, b) => a + b, 0);
  }

  get totalCreditDeposit(): number {
    return this.data.map(item => Number(item.CREDIT_DEPOSIT)).reduce((a, b) => a + b, 0);
  }

  get totalBalance(): number {
    return this.data.map(item => Number(item.BALANCE)).reduce((a, b) => a + b, 0);
  }

  get totalExposure(): number {
    return this.data.map(item => Number(item.EXPOSURE)).reduce((a, b) => a + b, 0);
  }

  get totalWithdrawal(): number {
    return this.data.map(item => Number(item.WITHDRAWAL)).reduce((a, b) => a + b, 0);
  }

  get totalPnl(): number {
    return this.data.map(item => Number(item.BETTING_PNL)).reduce((a, b) => a + b, 0);
  }

  get totalDeposit(): number {
    return this.totalCreditDeposit + this.totalCashDeposit;
  }
  deleteAccount(username: string) {
    let body = {
      NAME: username,
    };

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/delete`,
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.refreshData();
      }
    });
  }

  getAvailableBalance(id: string, type: string): Promise<number> {
    const uid = type === 'Withdraw' ? id : this.uData.ROLE == 'operator' ? this.uData.PARENT_ID : this.uData.ID;

    return firstValueFrom(
      this.apiService.send2ServerRelative(
        `${this.requestEP}/get/${uid}`
      ).pipe(
        map((data) => {
          if (data.status === 'ok' && data.result && data.result[0]) {
            const user = data.result[0];
            return Number(user.BALANCE) + Number(user.EXPOSURE);
          }
          return 0.0;
        }),
        catchError((error) => {
          console.error('Failed to fetch balance:', error);
          return of(0.0);
        })
      )
    );
  }

  async doTransfer(row: User, type: string) {
    let balance = await this.getAvailableBalance(row.ID, type);
    this.openDialog(row, type, balance, false, '0', '0')
  }
  openDialog(
    row: User,
    title: string,
    balance: number,
    confirmation: boolean,
    enterAnimationDuration: string,
    exitAnimationDuration: string
  ): void {
    this.isDialogOpen = true;
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      autoFocus: true,
      width: '450px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: {
        confirmation: confirmation,
        title: title,
        description: '',
        balance: balance,
        isDialogOpen: this.isDialogOpen,
        onAction: (amount: number, description: string, password: any, deposit_type: string) =>
          this.transfer(row.WALLET_ID, title.toLowerCase(), amount, description, password, deposit_type),
      },
      disableClose: true,
    });
    this.dialogRef = dialogRef;


    dialogRef.afterClosed().subscribe((result) => {
      this.isDialogOpen = false;
      this.dialogRef = null;
    });
  }

  onCheckBoxClick(userId: string, active: boolean) {
    let body = {
      IS_ACTIVE: !active,
      ID: userId,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/enable_disable',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
        this.cancel();
    });
  }

  hideAccount(userId: string, hidden: boolean) {
    let body = {
      IS_HIDDEN: !hidden,
      ID: userId,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/hide_unhide',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
        this.selectedTab.setValue('active');
    });

  }

  blockUnblock(userId: string, blocked: boolean) {
    let body = {
      IS_BLOCKED: !blocked,
      ID: userId,
    };
    let resp = this.apiService.send2ServerRelative(
      this.requestEP + '/block_unblock',
      true,
      body
    );
    resp.subscribe((data) => {
      if (data.status == 'ok')
        this.refreshData();
      this.selectedTab.setValue('active');
    });

  }

  transfer(walletId: number, type: string, amount: number, description: string, password: any, depositType: string ) {
      let from = type == 'deposit' ? this.loggedInUser.WALLET_ID : walletId;
      let to = type == 'deposit' ? walletId : this.loggedInUser.WALLET_ID;
        let body = {
            SOURCE_WALLET_ID: from,
            DESTINATION_WALLET_ID: to,
            AMOUNT: amount,
            IS_SELF_TRANSFER: false,
            DESCRIPTION: description,
            PASSWORD: password,
            DEPOSIT_TYPE: depositType
        }

        if (type == 'deposit') {
          this.depositWithdraw(body);
        } else {
          setTimeout(() => {
            this.depositWithdraw(body);
          }, 7000);
        }


  }

  depositWithdraw(body: any) {
    let resp = this.apiService.send2ServerRelative(
      `${this.walletEP}/transfer`, true, body
    );

    resp.subscribe({
      next: data => {
        if (data.status == 'ok'){
          this.dialog.closeAll();
          this.refreshData();
          this.updateParentAfterTransfer();
          this.getFunds();
          this.getDownlineBalance();
          this.snackbar.openSnackbar({
            message: "Successfully transferred!",
          })

          this.eventService.updateEvent.emit('transfer');
        } else {
          if (this.dialogRef) {
            this.dialogRef.componentInstance.errorMessage = data.result[0]; // Send error message to dialog
          }
        }
      },
      error: err => {
        if (this.dialogRef) {
          this.dialogRef.componentInstance.errorMessage = err;
        }
      }
    });
  }

  cancel() {
    this.selectedRow = '';
    this.transferFG.reset();
    this.error = false;
    this.errorMsg='';
  }

  clear() {
    this.error = false;
    this.errorMsg='';
  }

  getRowColor(row: { IS_ACTIVE: any; }) {
    return row.IS_ACTIVE ? '' : 'bg-warn';
  }
  getBalance(balance: any, exposure: any) {
    return Number(parseFloat(balance).toFixed(2)) + Number(parseFloat(exposure).toFixed(2));

  }

  getNumber(value: any) {
    let num = parseFloat(value);
    return Number(num.toFixed(2));
  }

  protected readonly Math = Math;
  protected readonly Number = Number;

  navigateToNavigationConfig(userId: string,name:string) {

    const cUrl = this.router.url;

    this.router.navigate(['/home/navigation-config'], { queryParams: { userId, name, cUrl } });
  }

  navigateToCommissionConfig(userId: string,name:string) {

    const cUrl = this.router.url;

    this.router.navigate(['/home/commission-management'], { queryParams: { userId, name, cUrl } });
  }

}

export interface User {
  ID: string,
  NAME: string,
  EMAIL: string,
  CREATED_ON: string,
  IS_ACTIVE: boolean,
  ROLE_NAME: string,
  PARENT_ID: string,
  LOSS_LIMIT_ENABLED: boolean,
  LOSS_LIMIT: number,
  IS_LINKED: boolean,
  WALLET_ID: number,
  BALANCE: number,
  EXPOSURE: number,
  WALLET_EXPOSURE: number,
  CURRENCY: string,
  CURRENCY_SYMBOL: string,
  IS_HIDDEN: boolean,
  IS_BLOCKED: boolean,
  BETTING_PNL: number,
  CREDIT_DEPOSIT: number,
  CASH_DEPOSIT: number,
  WITHDRAWAL: number,
  WALLET_BALANCE: number,
  PARENT_NAME : string
}

export interface Fund {
  FUNDS_FROM_PARENT_CASH: number,
  FUNDS_FROM_PARENT_CREDIT: number,
  FUNDS_FROM_CHILDREN: number,
  FUNDS_TO_PARENT: number,
  FUNDS_TO_CHILDREN: number,

}

export interface ParentUser {
  ID: string,
  BALANCE: number,
  CURRENCY_SYMBOL: string,
  ROLE_NAME: string,
  WALLET_ID: number,
}
