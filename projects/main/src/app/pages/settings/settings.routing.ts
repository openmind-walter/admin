import { Routes } from "@angular/router";
import { SupportedCountriesComponent } from "./supported-countries/supported-countries.component";
import { SupportedSportsComponent } from "./supported-sports/supported-sports.component";
import { RolesComponent } from "./roles/roles.component";

export const SettingsRoutes: Routes = [
    {
        path: '',
        children: [
          {
            path: 'supported-countries',
            component: SupportedCountriesComponent,
          },
          {
            path: 'supported-sports',
            component: SupportedSportsComponent,
          },
          {
            path: 'roles',
            component: RolesComponent
          }
        ]
    }

] 

