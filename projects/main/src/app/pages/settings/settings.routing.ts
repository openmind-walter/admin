import { Routes } from "@angular/router";
import { SupportedCountriesComponent } from "./supported-countries/supported-countries.component";
import { SupportedSportsComponent } from "./supported-sports/supported-sports.component";
import { RolesComponent } from "./roles/roles.component";
import {AuthGuard} from "../../auth.guard";

export const SettingsRoutes: Routes = [
    {
        path: '',
        children: [
          {
            path: 'supported-countries',
            component: SupportedCountriesComponent,
            // canActivate: [AuthGuard],
            // data: { permission: 'canConfigureCountry' }
          },
          {
            path: 'supported-sports',
            component: SupportedSportsComponent,
            // canActivate: [AuthGuard],
            // data: { permission: 'canConfigureSport' }
          },
          {
            path: 'roles',
            component: RolesComponent,
            // canActivate: [AuthGuard],
            // data: { permission: '' }
          }
        ]
    }

]

