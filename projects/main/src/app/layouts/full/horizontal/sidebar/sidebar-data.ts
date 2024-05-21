import { NavItem } from '../../vertical/sidebar/nav-item/nav-item';

export const navItems: NavItem[] = [
  {
    navCap: 'Home',
  },
  {
    displayName: 'Starter',
    iconName: 'home',
    route: 'starter',
  },


  //Settings
  {
    displayName: 'Settings',
    iconName: 'layout',
    route: 'settings',
    children: [
      {
        displayName: 'Supported Countries',
        iconName: 'point',
        route: 'settings/supported-countries',
      },
      {
        displayName: 'Supported Sports',
        iconName: 'point',
        route: 'settings/supported-sports',
      },
    ]
  },


  {
    navCap: 'Other',
  },
  {
    displayName: 'Menu Level',
    iconName: 'box-multiple',
    route: 'menu-level',
    children: [
      {
        displayName: 'Menu 1',
        iconName: 'point',
        route: '/menu-1',
        children: [
          {
            displayName: 'Menu 1',
            iconName: 'point',
            route: '/menu-1',
          },

          {
            displayName: 'Menu 2',
            iconName: 'point',
            route: '/menu-2',
          },
        ],
      },

      {
        displayName: 'Menu 2',
        iconName: 'point',
        route: '/menu-2',
      },
    ],
  },
];