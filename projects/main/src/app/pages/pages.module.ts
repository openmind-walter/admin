import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StarterComponent } from './starter/starter.component';
import { PagesRoutes } from './pages.routing.module';
import { MaterialModule } from '../material.module';
import { FormsModule } from '@angular/forms';
import { UsersComponent } from './home/users/users.component';
import { SessionTimeoutService } from '../../../../shared/src/lib/services/session-timeout.service';

@NgModule({
  imports: [
    CommonModule,
    MaterialModule,
    FormsModule,
    RouterModule.forChild(PagesRoutes),
    StarterComponent
  ],
  providers: [SessionTimeoutService]

})
export class PagesModule { }
