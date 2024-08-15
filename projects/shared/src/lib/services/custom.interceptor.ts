import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { ApiService } from './api.service';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { Router } from '@angular/router';

export const customInterceptor: HttpInterceptorFn = (req, next) => {
  const oApiService = inject(ApiService);
  let oUserData = oApiService.getUserToken();
  if (oUserData == null) {
    return next(req);
  }
  const cloneReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${oUserData.access_token}`,
    },
  });
  return next(cloneReq).pipe(
    catchError((err: HttpErrorResponse) => {
      console.log(err);
      if (err.status == 401) {
        const bRefresh = confirm('Session Expired.  Continue');
        if (bRefresh) {
          try {
            oApiService.$refreshToken.next(true);
          } catch {
            oApiService.logout();
          }
          
        }
      }
      console.log(err);
      return throwError(err);
    })
  );
};
