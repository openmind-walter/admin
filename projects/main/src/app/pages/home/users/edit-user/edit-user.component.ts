import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import {
  ApiResponse,
  ApiService,
} from '../../../../../../../shared/src/lib/services/api.service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  FormControl,
  FormGroup,
  Validators,
  AbstractControl,
  ValidatorFn,
  FormBuilder,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { TablerIconsModule } from 'angular-tabler-icons';
import { User } from '../users.component';
import { MaterialModule } from '../../../../material.module';

@Component({
  selector: 'edit-user',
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
  ],
  providers: [ApiService],
  templateUrl: './edit-user.component.html',
})
export class EditUserComponent implements OnInit, AfterViewInit {
  requestEP = 'users';
  data: User[] = [];
  user: '';
  username: any;
  userFG: FormGroup;

  customValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const forbidden =
        this.data.filter((d) => d.NAME == control.value).length > 0;
      return forbidden ? { forbiddenValue: { value: control.value } } : null;
    };
  }

  constructor(
    private apiService: ApiService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initForm();

    this.activatedRoute.queryParamMap.subscribe((p) => {
      this.username = p.get('name');
    });

    let resp = this.apiService.send2ServerRelative(
      `${this.requestEP}/${this.username}`,
    );
    resp.subscribe((data) => {
      if (data.status == 'ok') {
        let account = data.result[0];
        this.userFG.patchValue({
          email: account.EMAIL,
          password: account.PASSWORD,
        });
        this.user = account.NAME;
      }
    });
  }

  initForm() {
    this.userFG = this.fb.group({
      email: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  ngAfterViewInit(): void {}

  updateUser() {
    if (this.userFG.valid) {
      let formValues = this.userFG.value;
      let body = {
        NAME: this.username,
        PASSWORD: formValues.password,
        EMAIL: formValues.email,
      };

      let resp = this.apiService.send2ServerRelative(
        `${this.requestEP}/update`,
        true,
        body,
      );

      resp.subscribe((data) => {
        if (data.status == 'ok') {
          this.router.navigate(['/home/users']);
        }
      });
    }
  }
}
