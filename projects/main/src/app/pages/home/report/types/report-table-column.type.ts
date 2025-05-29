export interface PrimaryColumn {
  id: string
  colSpan: number
  name: string
  roles: string[]
}

export interface SecondaryColumn {
  id: string
  parentId: string
  name: string
  sortable: boolean
  roles: string[]
}
