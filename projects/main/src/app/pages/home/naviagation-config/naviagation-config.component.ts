import { MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle } from '@angular/material/card';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatList, MatListItem } from '@angular/material/list';
import { environment } from '../../../../../../shared/src/lib/environments/environment';
import { Component } from '@angular/core';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatTreeFlatDataSource, MatTreeFlattener, MatTreeModule } from '@angular/material/tree';
import { ApiService } from '../../../../../../shared/src/lib/services/api.service';

export class TodoItemNode {
  id!: string;
  name!: string;
  type!: string;
  parents: TodoItemNode[] = [];
  children?: TodoItemNode[];
}

export class TodoItemFlatNode {
  id: string;
  name: string;
  type: string;
  level!: number;
  expandable!: boolean;
}

@Component({
  selector: 'app-navigation-config',
  templateUrl: './naviagation-config.component.html',
  standalone: true,
  imports: [
    MatTreeModule,
    MatIcon,
    MatCard,
    MatCheckbox,
    MatCardHeader,
    MatCardContent,
    MatCardTitle,
    MatCardSubtitle,
    MatList,
    MatListItem,
    MatDivider
  ],
  styles: [`

    .text-muted {
      color: rgba(0, 0, 0, 0.6);
      font-size: 14px;
    }

    .navigation-container {
  display: flex;
  gap: 16px;

  .menu-column {
    width: 57%;
  }

  .hidden-items-column {
    width: 43%;
    border-left: 1px solid #ddd;
    padding-left: 16px;

    .column-title {
      font-weight: bold;
      margin-bottom: 8px;
    }

    .hidden-item {
      margin: 4px 0;
    }
  }
  .nav-content{
  padding: 100vh;
  }


  .clickable-node {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 5px;

  &:hover {
    background-color: #f0f0f0;
    border-radius: 4px;
  }

  mat-icon {
    margin-right: 8px;
  }
}


}

  `],
})

export class NaviagationConfigComponent {
  flatNodeMap = new Map<TodoItemFlatNode, TodoItemNode>();
  nestedNodeMap = new Map<TodoItemNode, TodoItemFlatNode>();

  treeControl: FlatTreeControl<TodoItemFlatNode>;
  treeFlattener: MatTreeFlattener<TodoItemNode, TodoItemFlatNode>;
  dataSource: MatTreeFlatDataSource<TodoItemNode, TodoItemFlatNode>;

  constructor(private apiService: ApiService) {
    this.treeFlattener = new MatTreeFlattener(
      this.transformer,
      this.getLevel,
      this.isExpandable,
      this.getChildren
    );
    this.treeControl = new FlatTreeControl(this.getLevel, this.isExpandable);
    this.dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

    this.fetchInitialData();
  }

  getLevel = (node: TodoItemFlatNode) => node.level;
  isExpandable = (node: TodoItemFlatNode) => node.expandable;
  getChildren = (node: TodoItemNode): TodoItemNode[] => node.children || [];
  hasChild = (_: number, node: TodoItemFlatNode) => node.expandable;

  transformer = (node: TodoItemNode, level: number) => {
    const flatNode = new TodoItemFlatNode();
    flatNode.id = node.id;
    flatNode.name = node.name;
    flatNode.type = node.type;
    flatNode.level = level;
    flatNode.expandable = node.type !== "MARKET";
    this.flatNodeMap.set(flatNode, node);
    return flatNode;
  };

  fetchInitialData() {
    const user = this.apiService.getUserData();
    this.getSports()
    this.getProfileHiddenNav(user.ID);
    this. getHiddenNav(user.ID);
  }


  getProfileHiddenNav(userId: string) {
    let resp = this.apiService.send2ServerRelative(`navigation_list/hidden/${userId}`, false);
    resp.subscribe((data: any) => {
      if (data.status == 'ok') {
        console.log(data.result);
      }
    });
  }


  getSports() {
    this.apiService.send2Server(environment.mURL + `/navigation/sports?locale=en`, false)
      .subscribe({
        next: data => {
          if (data?.message == 'Success') {
            this.dataSource.data = data.data;


          }

        }

      })
  }

  getHiddenNav(userId: string) {
    let resp = this.apiService.send2ServerRelative(`navigation_list/${userId}`, false);
    resp.subscribe((data: any) => {
      if (data.status == 'ok') {
        console.log(data.result);
      }
    });
  }


  getNavName(data: TodoItemNode): string {
    if (!data || !data.parents) {
      return data?.name || '';
    }
    const parentNames = data.parents.map(parent => parent.name);
    parentNames.push(data.name);

    return parentNames.join(' / ');
  }


  hideNav(node: TodoItemFlatNode, event: MouseEvent) {
    event.stopPropagation();

    const parentNode = this.flatNodeMap.get(node);
    if (parentNode) {
      // 

      const user = this.apiService.getUserData();

      const body = {
        NAV_ID: node.id,
        NAV_NAME: this.getNavName(parentNode),
        TYPE: node.type,
        USER_ID: user.ID,
      };

      this.apiService.send2ServerRelative(`navigation_list`, true, body)
        .subscribe((data) => {
          if (data.status == 'ok') {
            console.log(data)
          }
        });
    }


  }




  onNodeClick(node: TodoItemFlatNode, event: MouseEvent) {
    event.stopPropagation();
    const parentNode = this.flatNodeMap.get(node);
    if (!node.expandable || parentNode?.children?.length) return;
    const expandedNodes = this.treeControl.expansionModel.selected.map(n => n.id);
    let apiUrl = '';
    switch (node.type) {
      case 'EVENT_TYPE':
        apiUrl = `/navigation/sports/${node.id}?locale=en`;
        this.flatNodeMap.forEach((node, key) => {
          if (node.type == 'EVENT_TYPE') {
            // Clear children for non-‘EVENT_TYPE’ nodes (adjust this as needed)
            node.children = [];
          }
        });

        break;
      case 'EVENT':
        apiUrl = `/navigation/event/${node.id}?locale=en`;

        // Call another API for 'EVENT' type node
        this.apiService.send2Server(environment.mURL + `/navigation/event-market/${node.id}?locale=en`, false).subscribe({
          next: data => {
            if (data?.message == 'Success') {
              // Handle the event market data (e.g., add it to the node or parent)
              const eventMarketNodes = data?.data;

              if (parentNode?.children) {
                parentNode.children.push(...eventMarketNodes);  // Assuming you're adding this data as children of the parent node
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
            const nodes = data?.data;
            parentNode!.children = nodes;
            this.dataSource.data = [...this.dataSource.data];

            // Restore expanded state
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
        this.treeControl.expand(node);
      }
    });
  }

  private restoreExpansion(node: TodoItemNode, expandedNodeIds: Set<string>) {
    if (expandedNodeIds.has(node.id)) {
      const flatNode = this.nestedNodeMap.get(node);
      if (flatNode) this.treeControl.expand(flatNode);
    }

    // Recursively restore for child nodes
    node.children?.forEach(child => this.restoreExpansion(child, expandedNodeIds));
  }




}
