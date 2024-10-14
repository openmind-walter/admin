import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root', 
})
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  showNotification(message: string, type: 'success' | 'error') {
    const snackBarClass = type === 'success' ? 'success-snackbar' : 'error-snackbar';

    this.snackBar.open(message, 'X', {
      duration: 1000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [snackBarClass], 
    });
    
  }
}
