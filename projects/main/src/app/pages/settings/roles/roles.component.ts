import { Component, AfterViewInit, OnInit } from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../shared/src/lib/services/api.service';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  FormControl,
  FormGroup,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidatorFn,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'roles',
  standalone: true,
  imports: [
    MaterialModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
  ],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss'],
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
})
export class RolesComponent implements AfterViewInit, OnInit {
  requestEP = 'roles';
  permissionEP = 'permissions';
  data: RoleList[] = [];
  columnsToDisplay = ['NAME', 'DESCRIPTION'];
  columnsToDisplayWithExpand = [...this.columnsToDisplay, 'expand'];
  expandedElement: RoleList | null = null;
  permissionsUnderRole: RolePermissionList[] = [];
  permissions: PermissionList[] = [];

  roleFg = new FormGroup({
    name: new FormControl(''),
    description: new FormControl(''),
  });

  isLoadingResults = true;
  isRateLimitReached = false;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.roleFg = this.fb.group({
      name: ['', [Validators.required, this.customValidator()]],
      description: [''],
    });
  }

  ngAfterViewInit(): void {
    this.fetchData();
    this.fetchPermissions();
  }

  // Validate existing role name
  customValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const forbidden =
        this.data.filter((d) => d.NAME == control.value).length > 0;
      return forbidden ? { forbiddenValue: { value: control.value } } : null;
    };
  }

  async fetchData() {
    merge()
      .pipe(
        startWith({}),
        switchMap(() => {
          this.isLoadingResults = true;
          return this.fetch(this.requestEP);
        }),
        map((data) => {
          // Flip flag to show that loading has finished.
          this.isLoadingResults = false;
          this.isRateLimitReached = false;
          // this.resultsLength = data.result.length;

          return data.result;
        }),
        catchError(() => {
          this.isLoadingResults = false;
          this.isRateLimitReached = true;
          return observableOf([]);
        }),
      )
      .subscribe((data) => {
        this.data = data;
      });
  }

  fetch(url: string): Observable<ApiResponse> {
    return this.apiService.send2ServerRelative(url);
  }

  fetchPermissions() {
    let resp = this.apiService.send2ServerRelative(this.permissionEP);
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.permissions = data.result;
      }
    });
  }

  getPermissions(role: string) {
    let resp = this.apiService.send2ServerRelative(`permissions/get/${role}`);
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        this.permissionsUnderRole = data.result;
        let updatedPermissions = this.updatePermissionList(data.result);
        this.permissions = updatedPermissions;
      }
    });
  }

  updatePermissionList(rolePermissions: RolePermissionList[]) {
    let permissions = this.permissions.reduce(
      (perms: PermissionList[], currentItem1) => {
        let matchingItem = rolePermissions.find(
          (item) => item.PERMISSION_NAME === currentItem1.NAME,
        );
        if (matchingItem) {
          perms.push({ ...currentItem1, IS_ENABLED: true });
        } else {
          perms.push({ ...currentItem1, IS_ENABLED: false });
        }
        return perms;
      },
      [],
    );

    return permissions;
  }

  create() {
    if (this.roleFg.valid) {
      let formValues = this.roleFg.value;
      let body = {
        NAME: formValues.name,
        DESCRIPTION: formValues.description,
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}`,
        true,
        body,
      );
      resp.subscribe((data) => {
        if (data.status == 'ok') {
          window.location.reload();
        }
      });
    }
  }

  onCheckBoxClick(permissionName: string, event: any) {
    let body = {
      PERMISSION_NAME: permissionName,
      ROLE_NAME: this.expandedElement?.NAME,
    };

    let path = '';
    if (event.checked) {
      path = 'add';
    } else {
      path = 'delete';
    }

    let resp = this.apiService.send2ServerRelative(
      `${this.permissionEP}/${path}`,
      true,
      body,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') this.router.navigate([this.router.url]);
    });
  }
}

export interface RolePermissionList {
  PERMISSION_NAME: string;
  ROLE_NAME: string;
}

export interface RoleList {
  CREATED_AT: string;
  NAME: string;
  DESCRIPTION: string;
}

export interface PermissionList {
  NAME: string;
  DESCRIPTION: string;
  IS_ENABLED: boolean;
}
