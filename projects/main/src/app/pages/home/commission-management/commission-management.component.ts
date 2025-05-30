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
import {  Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import {ConfirmationDialogComponent} from "../../dialog/confirmation-dialog.component";
import {MatDialog} from "@angular/material/dialog";


@Component({
  selector: 'commission-management',
  templateUrl: './commission-management.component.html',
  standalone: true,
  imports: [
    MatTreeModule,
    MatIcon,
    MatCard,
    MatCardHeader,
    MatCardContent,
    MatCardTitle,
    MaterialModule,
    CommonModule
  ],
})

export class CommissionManagementComponent  {
  title: string;
  flatNodeMap = new Map<TodoItemFlatNode, Nav>();
  nestedNodeMap = new Map<Nav, TodoItemFlatNode>();
  treeControl: FlatTreeControl<TodoItemFlatNode>;
  treeFlattener: MatTreeFlattener<Nav, TodoItemFlatNode>;
  dataSource: MatTreeFlatDataSource<Nav, TodoItemFlatNode>;
  hiddenUserNavs: HiddenUserNav[] = []
  groupedHiddenNavs: GroupedHiddenNav[] | null = null;
  hiddenNavs: HiddenNav[] = [];
  isLoadingResults = true;

  constructor(private apiService: ApiService, private route: ActivatedRoute, private router: Router, private dialog: MatDialog) {
    this.route.data.subscribe(data => {
      this.title = data['title']; // Set the title based on the route
    });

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
    if(this.sebUserId)
    {  this.routerSubscription = this.router.events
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
    flatNode.amount = node.amount;
    flatNode.expandable = node.type !== "MARKET";
    this.flatNodeMap.set(flatNode, node);
    return flatNode;
  };

  navigateToUser() {
    this.router.navigate([this.cUrl]);
  }

  fetchInitialData() {
    if(!this.isLoadingResults)  return;
    const user = this.apiService.getUserData();
    // if (!this.sebUserId && !this.subName) {
    //   this.getHiddenNav(user.PARERNT_ID);
    // }
    // else this.getSports();

    this.getSports(this.sebUserId ?? user.ID);
    // this.getUserHiddenNav(this.sebUserId ?? user.ID);
  }


  getUserHiddenNav(userId: string) {
    let cr = this.title.toLowerCase();
    let resp = this.apiService.send2ServerRelative(`comm_risk/${cr}/${userId}`, false);
    return resp.subscribe((data: any) => {
      if (data.status == 'ok') {

        this.hiddenUserNavs = data.result
        this.mapSetValues(data.result);
        this.groupHiddenNavs(this.hiddenUserNavs);
      }
    });
  }


  getSports(userId: string) {
    this.apiService.send2Server(environment.mURL + `/navigation/sports?locale=en`, false)
      .subscribe({
        next: data => {
          if (data?.message === 'Success') {

            this.dataSource.data = data.data;
            this.getUserHiddenNav(userId)
          }
          this.isLoadingResults = false;
        },
        error: err => {
          console.error('Error fetching sports:', err);
          this.isLoadingResults = false;
        }
      });
  }


  mapSetValues(hiddenNavs: HiddenUserNav[]) {
    const navValueMap = new Map(hiddenNavs.map(item => [item.NAV_ID, item.VALUE]));

    this.dataSource.data = this.dataSource.data.map(currentItem => ({
      ...currentItem,
      amount: navValueMap.has(currentItem.id) ? Number(navValueMap.get(currentItem.id)) : 0,
    }));

    // console.log(this.dataSource.data);
  }

  // getHiddenNav(parentId?: string) {
  //   if (!parentId || parentId == '') {
  //     this.getSports();
  //     return;
  //   }
  //   let resp = this.apiService.send2ServerRelative(`navigation_list/${parentId}`, false);
  //   return resp.subscribe((data: any) => {
  //     if (data.status == 'ok') {
  //       this.hiddenNavs = data.result;
  //       this.getSports();
  //     }
  //   });
  // }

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


  setCommission(node: TodoItemFlatNode, event: MouseEvent, amount: number) {
    event.stopPropagation();

    // if (this.isUserHiddenNav(node.id)) return

    const parentNode = this.flatNodeMap.get(node);

    if (parentNode) {
      const user = this.apiService.getUserData();
      let cr = this.title.toLowerCase();
      const body = {
        NAV_ID: node.id,
        NAV_NAME: this.getNavName(parentNode)?.replace("'s", ' '),
        TYPE: node.type,
        VALUE: amount,
        VALUE_TYPE: cr,
        USER_ID: this.sebUserId ?? user.ID,
      };

      this.apiService.send2ServerRelative(`comm_risk`, true, body)
        .subscribe((data) => {
          if (data.status == 'ok') {
            this.getUserHiddenNav(this.sebUserId ?? user.ID)
          }
        });
    }


  }

  onNodeClick(node: TodoItemFlatNode, event: MouseEvent, toggle: boolean) {
    event.stopPropagation();
    if (toggle)
      this.treeControl.toggle(node);
    const parentNode = this.flatNodeMap.get(node);
    if (!node.expandable || parentNode?.children?.length) return;
    const expandedNodes = this.treeControl.expansionModel.selected.map(n => n.id);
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
        this.apiService.send2Server(environment.mURL + `/navigation/event-market/${node.id}?locale=en`, false).subscribe({
          next: data => {
            if (data?.message == 'Success') {
              const eventMarketNodes = data.data?.lenghth && data?.data?.filter((p: Nav) => !this.isHiddenNav(p.id));
              if (parentNode?.children) {
                parentNode.children.push(...eventMarketNodes);
              }
            }
          }
        });
        break;
      case 'GROUP':

        apiUrl = `/navigation/group/${node.id}?locale=en`;
        break;
    }

    if (apiUrl) {
      this.apiService.send2Server(environment.mURL + apiUrl, false).subscribe({
        next: data => {
          if (data?.message == 'Success') {
            let nodes = data.data.filter((p: Nav) => !this.isHiddenNav(p.id)) as Nav[];
            if (node.id == '2147483666' || node.id == '2147483999' || node.id == '2147483647') {
              nodes = nodes.map(node => {
                return node?.startTime
                  ? { ...node, name: `${format(parseISO(node.startTime), 'HH:mm')} ${node?.name}` }
                  : node;
              });
            }
            parentNode!.children = nodes;
            this.dataSource.data = [...this.dataSource.data];
            this.restoreExpandedState(expandedNodes);
            this.treeControl.expand(node);
          }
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
    return !!this.hiddenUserNavs.find(n => n.NAV_ID == id)
  }


  openItem(navId: string, event: MouseEvent, id?: number) {

    event.stopPropagation();
    const ID = id ? id : this.hiddenUserNavs.find(n => n.NAV_ID == navId)?.ID;

    if (!ID) return;
    const user = this.apiService.getUserData();
    const body = {
      ID,
    };

    this.apiService.send2ServerRelative(`navigation_list/delete`, true, body)
      .subscribe((data) => {
        if (data.status == 'ok') {
          this.getUserHiddenNav(this.sebUserId?? user.ID);
        }
      });
  }

  isHiddenNav(id: string) {
    return !!this.hiddenNavs.find(n => n.NAV_ID == id)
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

  openDialog(
    node: TodoItemFlatNode,
    event: MouseEvent,
    confirmation: boolean,
    enterAnimationDuration: string,
    exitAnimationDuration: string
  ): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '450px',
      enterAnimationDuration,
      exitAnimationDuration,
      data: {
        confirmation: confirmation,
        title: node.name,
        value: node.amount,
        type: this.title,
        onAction: (amount: number) => this.setCommission(node, event, amount),
      },
    });

    dialogRef.afterClosed().subscribe((result) => {

    });
  }

  protected readonly console = console;
}


type GroupedHiddenNav = {
  type: string;
  hiddenNavs: HiddenUserNav[];
};

class Nav {
  id!: string;
  name!: string;
  type!: string;
  amount: number;
  parents: Nav[] = [];
  children?: Nav[];
  startTime?: string;
}


interface HiddenUserNav {
  ID: number;
  NAV_ID: string;
  NAV_NAME: string;
  TYPE: string;
  VALUE: number;
  VALUE_TYPE: string;
}

interface HiddenNav {
  NAV_ID: string;
  TYPE: string;
  VALUE: number;
  VALUE_TYPE: string;
}

class TodoItemFlatNode {
  id: string;
  name: string;
  type: string;
  amount: number;
  level!: number;
  expandable!: boolean;
}
