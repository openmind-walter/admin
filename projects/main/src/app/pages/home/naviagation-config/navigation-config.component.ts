import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { environment } from '../../../../../../shared/src/lib/environments/environment';
import { Component } from '@angular/core';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatTreeFlatDataSource, MatTreeFlattener, MatTreeModule } from '@angular/material/tree';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { parseISO, format } from 'date-fns';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { MatSliderModule } from "@angular/material/slider";


@Component({
  selector: 'app-navigation-config',
  templateUrl: './navigation-config.component.html',
  standalone: true,
  imports: [
    MatTreeModule,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatSliderModule,
    MatCardContent,
    MatCardTitle,
    MaterialModule,
    CommonModule
  ],
  styles: [`
    .text-muted {
      color: rgba(0, 0, 0, 0.6);
      font-size: 14px;
    }

    .navigation-container {
      display: flex;
      gap: 16px;
    }
    .menu-column {
      width: 50%;
    }
    .hidden-items-column {
      width: 50%;
      border-left: 1px solid #ddd;
      padding-left: .9rem;
    }
    .hidden-items-title {
      color: #333;
      text-align: center;
    }
    .hidden-item {
      margin: 4px 0;
    }

    /* Tree custom styles */
    mat-tree {
      padding-left: 2.5rem;
      position: relative;
    }
    mat-tree::before {
      content: '';
      position: absolute;
      left: 28px; /* vertical line passes through diamond center */
      top: 0;
      bottom: 0;
      width: 2px;
      background: #111;
      z-index: 0;
    }

    .mat-tree-node,
    .mat-nested-tree-node {
      position: relative;
      z-index: 1;
      background: transparent !important;
      box-shadow: none !important;
      margin-bottom: 0.2rem;
      min-height: 2.2rem;
    }

    .mat-tree-node .node-content,
    .mat-nested-tree-node .node-content {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.2rem 0.5rem 0.2rem 0.2rem;
      min-height:1.08rem;
      background: transparent;
      border-radius: 0.3rem;
      font-size: 1.08rem;
      font-weight: 400;
      position: relative;
    }

    /* Diamond node marker - center on vertical line */
    // .mat-tree-node::before,
    // .mat-nested-tree-node::before {
    //   content: '';
    //   position: absolute;
    //   left: 21px; /* 28px (vertical line) - 7px (half diamond width) */
    //   top: 50%;
    //   transform: translateY(-50%) rotate(45deg);
    //   width: 14px;
    //   height: 14px;
    //   background: #111;
    //   border: 2px solid #111;
    //   z-index: 2;
    //   box-sizing: border-box;
    // }

    .mat-nested-tree-node:not(:last-child)::after {
      content: '';
      position: absolute;
      left: 28px;
      top: 50%;
      height: calc(100% - 1.1rem);
      width: 2px;
      background: #111;
      z-index: 1;
      transform: translateY(-50%);
    }

    .mat-nested-tree-node .node-content::before {
      content: '';
      display: block;
      position: absolute;
      left: 7px; /* aligns with diamond left edge */
      top: 50%;
      width: 1.5rem;
      height: 2px;
      background: #111;
      z-index: 1;
      transform: translateY(-50%);
    }
    .mat-tree-node.level-0 .node-content::before,
    .mat-nested-tree-node.level-0 .node-content::before {
      display: none;
    }

    /* Slide toggle custom style to match image */
    .mat-slide-toggle {
      margin-right: 0.5rem;
      margin-left: 0.2rem;
      height: 24px;
      --slide-toggle-cyan: #2ad2c9;
    }
    .mat-slide-toggle .mat-slide-toggle-bar {
      background-color: var(--slide-toggle-cyan) !important;
      opacity: 1 !important;
      height: 20px !important;
      border-radius: 12px !important;
      transition: background 0.2s;
      box-shadow: none !important;
      border: none !important;
    }
    .mat-slide-toggle.mat-checked .mat-slide-toggle-bar {
      background-color: var(--slide-toggle-cyan) !important;
    }
    .mat-slide-toggle .mat-slide-toggle-thumb {
      background-color: #fff !important;
      border: none !important;
      box-shadow: none !important;
      width: 16px !important;
      height: 16px !important;
      margin-top: 2px;
      margin-left: 2px;
    }
    .mat-slide-toggle.mat-checked .mat-slide-toggle-thumb {
      background-color: #fff !important;
    }
    .mat-slide-toggle .mat-slide-toggle-label-content {
      display: none;
    }
    .mat-slide-toggle .mat-ripple-element {
      display: none !important;
    }

    .custom-switch {
      width: 38px;
      height: 22px;
      background: #e0f7fa;
      border-radius: 12px;
      position: relative;
      display: inline-block;
      margin-right: 0.5rem;
      vertical-align: middle;
    }
    .custom-switch .slider {
      position: absolute
    }
    .custom-subtitle {
      padding-left:1rem;
      font-size: 1.1rem;
      color: #666;
    }
    .header-row {
      display: flex;
      align-items: center;
      padding:0;
    }

    .user-subtitle {
      font-size: 0.875rem;
      color: #555;
    }
    .back-btn{
      width:1rem;
      height:1rem;
      font-size: 0.875rem;
    }


.custom-switch {
  width: 36px;
  height: 20px;
  border-radius: 12px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s;
  background-color: transparent;
  border: 2px solid #5AC2BC;

  .switch-thumb {
    width: 16px;
    height: 16px;
    background-color: white;
    border-radius: 50%;
    position: absolute;
    top: 1px;
    left: 1px;
    transition: transform 0.3s;
    border: 2px solid #5AC2BC;
  }

  &.checked {
    background-color: #5AC2BC;
    border: none;

    .switch-thumb {
      transform: translateX(16px);
      border: none;
    }
  }
}


  `],
})

export class NavigationConfigComponent {
  flatNodeMap = new Map<TodoItemFlatNode, Nav>();
  nestedNodeMap = new Map<Nav, TodoItemFlatNode>();
  treeControl: FlatTreeControl<TodoItemFlatNode>;
  treeFlattener: MatTreeFlattener<Nav, TodoItemFlatNode>;
  dataSource: MatTreeFlatDataSource<Nav, TodoItemFlatNode>;
  hiddenUserNavs: HiddenUserNav[] = []
  groupedHiddenNavs: GroupedHiddenNav[] | null = null;
  hiddenNavs: HiddenNav[] = [];
  isLoadingResults = true;
  loadingNodeId: string | null = null;

  constructor(private apiService: ApiService, private route: ActivatedRoute, private router: Router) {
    this.treeFlattener = new MatTreeFlattener(
      this.transformer,
      this.getLevel,
      this.isExpandable,
      this.getChildren
    );


    this.route.queryParamMap.subscribe((params) => {
      this.sebUserId = params.get('userId');
      this.subName = params.get('name');
      this.cUrl = params.get('cUrl');
    });

    this.treeControl = new FlatTreeControl(this.getLevel, this.isExpandable);
    this.dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);
    if (this.sebUserId) {
      this.routerSubscription = this.router.events
        .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
        .subscribe((event) => {
          const currentUrlTree = this.router.parseUrl(event.url);
          const hasUserIdParam = !!currentUrlTree.queryParams['userId'];

          if (!hasUserIdParam) {
            this.isLoadingResults = true;
            this.sebUserId = null;
            this.subName = null;
            this.cUrl = null;
          }
          this.fetchInitialData();
        });
    }

    this.fetchInitialData();
  }


  sebUserId: string | null = null;
  subName: string | null = null;
  cUrl: string | null = null;
  private routerSubscription!: Subscription;



  getLevel = (node: TodoItemFlatNode) => node.level;
  isExpandable = (node: TodoItemFlatNode) => node.expandable;
  getChildren = (node: Nav): Nav[] => node.children || [];
  hasChild = (_: number, node: TodoItemFlatNode) => node.expandable;

  transformer = (node: Nav, level: number) => {
    const flatNode = new TodoItemFlatNode();
    flatNode.id = node.id;
    flatNode.name = node.name;
    flatNode.type = node.type;
    flatNode.level = level;
    flatNode.expandable = node.type !== "MARKET";
    this.flatNodeMap.set(flatNode, node);
    return flatNode;
  };

  navigateToUser() {
    this.router.navigate([this.cUrl]);
  }

  fetchInitialData() {
    if (!this.isLoadingResults) return;
    const user = this.apiService.getUserData();
    if (!this.sebUserId && !this.subName) {
      this.getHiddenNav(user.PARERNT_ID);
    }
    else this.getSports();

    this.getUserHiddenNav(this.sebUserId ?? user.ID);
  }


  getUserHiddenNav(userId: string) {
    let resp = this.apiService.send2ServerRelative(`navigation_list/hidden/${userId}`, false);
    return resp.subscribe((data: any) => {
      if (data.status == 'ok') {
        this.hiddenUserNavs = data.result
        this.groupHiddenNavs(this.hiddenUserNavs);
      }
    });
  }


  getSports() {
    this.apiService.send2Server(environment.mURL + `/navigation/sports?locale=en`, false)
      .subscribe({
        next: data => {
          if (data?.message === 'Success') {
            this.dataSource.data = this.subName ? data.data : data.data.filter((p: Nav) => !this.isHiddenNav(p.id));
          }
          this.isLoadingResults = false;
        },
        error: err => {
          console.error('Error fetching sports:', err);
          this.isLoadingResults = false;
        }
      });
  }

  getHiddenNav(parentId?: string) {
    if (!parentId || parentId == '') {
      this.getSports();
      return;
    }
    let resp = this.apiService.send2ServerRelative(`navigation_list/${parentId}`, false);
    return resp.subscribe((data: any) => {
      if (data.status == 'ok') {
        this.hiddenNavs = data.result;
        this.getSports();
      }
    });
  }

  groupHiddenNavs(hiddenNavs: HiddenUserNav[]) {
    if (hiddenNavs.length === 0) {
      this.groupedHiddenNavs = null;
      return;
    }

    const order = ["EVENT_TYPE", "GROUP", "EVENT", "RACE", "MARKET"];

    // Group by TYPE
    const grouped = hiddenNavs.reduce((acc, nav) => {
      const group = acc.find((g) => g.type === nav.TYPE);
      if (group) {
        group.hiddenNavs.push(nav);
      } else {
        acc.push({ type: nav.TYPE, hiddenNavs: [nav] });
      }
      return acc;
    }, [] as GroupedHiddenNav[]);

    // Ensure order by type based on the predefined order
    this.groupedHiddenNavs = order
      .map((type) => grouped.find((g) => g.type === type))
      .filter((group): group is GroupedHiddenNav => !!group);
  }



  getNavName(data: Nav): string {
    if (!data || !data.parents) {
      return (data?.name || '');
    }
    const parentNames = data.parents.map(parent => parent.name);
    parentNames.push(data.name);

    return parentNames.join(' / ');
  }


  hideNav(node: TodoItemFlatNode, event: MouseEvent) {

    this.isLoadingResults = true;
    event.stopPropagation();

    if (this.isUserHiddenNav(node.id)) return

    const parentNode = this.flatNodeMap.get(node);
    if (parentNode) {

      const user = this.apiService.getUserData();

      const body = {
        NAV_ID: node.id,
        NAV_NAME: this.getNavName(parentNode)?.replace("'s", ' '),
        TYPE: node.type,
        USER_ID: this.sebUserId ?? user.ID,
      };

      this.apiService.send2ServerRelative(`navigation_list`, true, body)
        .subscribe({
          next: (data) => {
            if (data.status == 'ok') {
              this.getUserHiddenNav(this.sebUserId ?? user.ID);
            }
            this.isLoadingResults = false;
          },
          error: (err) => {
            this.isLoadingResults = false;
          }
        });
    }


  }

  onNodeClick(node: TodoItemFlatNode, event: MouseEvent, toggle: boolean) {
    event.stopPropagation();
    if (toggle)
      this.treeControl.toggle(node);
    // this.isLoadingResults = true;
    this.loadingNodeId = node.id;
    const parentNode = this.flatNodeMap.get(node);
    if (!node.expandable || parentNode?.children?.length) {
      // this.isLoadingResults = false;
      this.loadingNodeId = null;
      return;
    }
    let apiUrl = '';
    switch (node.type) {
      case 'EVENT_TYPE':
        apiUrl = `/navigation/sports/${node.id}?locale=en`;
        this.flatNodeMap.forEach((node, key) => {
          if (node.type == 'EVENT_TYPE') {
            node.children = [];
          }
        });

        break;
      case 'EVENT':
      case 'RACE':
        apiUrl = `/navigation/event/${node.id}?locale=en`;

        break;
      case 'GROUP':

        apiUrl = `/navigation/group/${node.id}?locale=en`;
        break;
    }

    if (apiUrl) {
      const expandedNodes = this.treeControl.dataNodes
        .filter(node => this.treeControl.isExpanded(node))
        .map(node => node.id);

      this.apiService.send2Server(environment.mURL + apiUrl, false).subscribe({
        next: data => {
          if (data?.message == 'Success') {
            let nodes = data.data.filter((p: Nav) => !this.isHiddenNav(p.id)) as Nav[];

            if (node.id == '2147483666' || node.id == '2147483999') {
              nodes = nodes.map(node => {
                return node?.startTime
                  ? { ...node, name: `${format(parseISO(node.startTime), 'HH:mm')} ${node?.name}` }
                  : node;
              });
            }
            parentNode!.children = nodes;
            this.dataSource.data = [...this.dataSource.data];
            this.treeControl.expand(node);
            this.restoreExpandedState(expandedNodes);

          }
          // this.isLoadingResults = false;
          this.loadingNodeId = null;
        },
        error: err => {
          console.error('Error fetching node children:', err);
          // this.isLoadingResults = false;
          this.loadingNodeId = null;
        }
      });
    }

  }

  private restoreExpandedState(expandedNodeIds: string[]) {
    this.treeControl.dataNodes.forEach(node => {
      if (expandedNodeIds.includes(node.id)) {
        this.treeControl.toggle(node);
      }
    });
  }

  private restoreExpansion(node: Nav, expandedNodeIds: Set<string>) {
    if (expandedNodeIds.has(node.id)) {
      const flatNode = this.nestedNodeMap.get(node);
      if (flatNode) this.treeControl.expand(flatNode);
    }
    node.children?.forEach(child => this.restoreExpansion(child, expandedNodeIds));
  }

  isUserHiddenNav(id: string) {
    return this.hiddenUserNavs.find(n => n.NAV_ID == id) ? true : false
  }


  openItem(navId: string, event: MouseEvent, id?: number) {
    this.isLoadingResults = true;
    event.stopPropagation();
    const ID = id ? id : this.hiddenUserNavs.find(n => n.NAV_ID == navId)?.ID;

    if (!ID) return;
    const user = this.apiService.getUserData();
    const body = {
      ID,
    };

    this.apiService.send2ServerRelative(`navigation_list/delete`, true, body)
      .subscribe({
        next: (data) => {
          if (data.status == 'ok') {
            this.getUserHiddenNav(this.sebUserId ?? user.ID);
          }
          this.isLoadingResults = false;
        },
        error: (err) => {
          this.isLoadingResults = false;
        }
      });
  }

  isHiddenNav(id: string) {
    return this.hiddenNavs.find(n => n.NAV_ID == id) ? true : false
  }

  getTypeName(type: string): string | undefined {
    const typeMapping: Record<string, string> = {
      "MARKET": "Markets",
      "EVENT_TYPE": "Sports",
      "EVENT": "Events",
      "GROUP": "Groups",
      "RACE": "Races"
    };

    return typeMapping[type];
  }

  onToggleNav(node: TodoItemFlatNode) {
    if (this.isUserHiddenNav(node.id)) {
      // Create a dummy MouseEvent for compatibility
      this.openItem(node.id, new MouseEvent('click'));
    } else {
      this.hideNav(node, new MouseEvent('click'));
    }
  }
}


type GroupedHiddenNav = {
  type: string;
  hiddenNavs: HiddenUserNav[];
};

class Nav {
  id!: string;
  name!: string;
  type!: string;
  parents: Nav[] = [];
  children?: Nav[];
  startTime?: string;
}


interface HiddenUserNav {
  ID: number;
  NAV_ID: string;
  NAV_NAME: string;
  TYPE: string;
}

interface HiddenNav {
  NAV_ID: string;
  TYPE: string;
}

class TodoItemFlatNode {
  id: string;
  name: string;
  type: string;
  level!: number;
  expandable!: boolean;
}
