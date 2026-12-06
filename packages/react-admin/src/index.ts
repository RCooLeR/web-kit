// @rcooler/react-admin: admin screen patterns in the familiar publishing-dashboard layout, and the
// controls of an editing screen: switches, segmented choices, sortable and collapsible rows,
// repeaters, pickers, popovers and dialogs. The app
// loads "@rcooler/react-admin/admin.css" once and maps its theme onto the --rc-admin-* custom
// properties (see the README). Every text a component shows comes from the app, in its language;
// the English defaults exist for tests and prototypes.

export { AdminLayout, ADMIN_PHONE_QUERY } from "./components/AdminLayout/index.js";
export type { AdminLayoutProps } from "./components/AdminLayout/index.js";
export { AdminMenu } from "./components/AdminMenu/index.js";
export type {
  AdminMenuItem,
  AdminMenuProps,
  AdminMenuSection,
} from "./components/AdminMenu/index.js";
export { BulkActions } from "./components/BulkActions/index.js";
export type { BulkAction, BulkActionsProps } from "./components/BulkActions/index.js";
export { CardPicker } from "./components/CardPicker/index.js";
export type { CardPickerProps, PickerGroup, PickerOption } from "./components/CardPicker/index.js";
export { CollapsibleRow, revealRow } from "./components/CollapsibleRow/index.js";
export type { CollapsibleRowProps } from "./components/CollapsibleRow/index.js";
export { Dialog } from "./components/Dialog/index.js";
export type { DialogProps } from "./components/Dialog/index.js";
export { FormActions, FormTable, FormTableRow } from "./components/FormTable/index.js";
export type { FormTableProps, FormTableRowProps } from "./components/FormTable/index.js";
export { InputGroup } from "./components/InputGroup/index.js";
export type { InputGroupProps } from "./components/InputGroup/index.js";
export { ListSearch } from "./components/ListSearch/index.js";
export type { ListSearchProps } from "./components/ListSearch/index.js";
export { ListTable, defaultListTableLabels } from "./components/ListTable/index.js";
export type {
  ListColumn,
  ListTableLabels,
  ListTableProps,
  ListTableSelection,
  RowAction,
} from "./components/ListTable/index.js";
export { ListViews } from "./components/ListViews/index.js";
export type { ListView, ListViewsProps } from "./components/ListViews/index.js";
export { NavTabs } from "./components/NavTabs/index.js";
export type { NavTabsProps } from "./components/NavTabs/index.js";
export { Notice } from "./components/Notice/index.js";
export type { NoticeProps, NoticeTone } from "./components/Notice/index.js";
export { Pagination, defaultPaginationLabels } from "./components/Pagination/index.js";
export type { PaginationLabels, PaginationProps } from "./components/Pagination/index.js";
export {
  PostBox,
  PostBoxes,
  defaultPostBoxLabels,
  usePostBoxLayout,
} from "./components/PostBox/index.js";
export type {
  PostBoxDefinition,
  PostBoxLabels,
  PostBoxLayout,
  PostBoxLayoutState,
  PostBoxProps,
  PostBoxesProps,
} from "./components/PostBox/index.js";
export { Popover } from "./components/Popover/index.js";
export type { PopoverProps } from "./components/Popover/index.js";
export { Repeater, defaultRepeaterLabels } from "./components/Repeater/index.js";
export type { RepeaterLabels, RepeaterProps, RepeaterRow } from "./components/Repeater/index.js";
export { PageActionLink, ScreenHeader } from "./components/ScreenHeader/index.js";
export type { PageAction, ScreenHeaderProps } from "./components/ScreenHeader/index.js";
export { ScreenOptions } from "./components/ScreenOptions/index.js";
export type {
  ScreenOptionChoice,
  ScreenOptionGroup,
  ScreenOptionsPerPage,
  ScreenOptionsProps,
} from "./components/ScreenOptions/index.js";
export { SegmentedControl } from "./components/SegmentedControl/index.js";
export type {
  SegmentedControlProps,
  SegmentedOption,
} from "./components/SegmentedControl/index.js";
export { DEFAULT_SNACKBAR_MS, Snackbar } from "./components/Snackbar/index.js";
export type { SnackbarNotice, SnackbarProps } from "./components/Snackbar/index.js";
export { SortableList, defaultSortableLabels, moveItem } from "./components/SortableList/index.js";
export type {
  SortableLabels,
  SortableListProps,
  SortableMove,
  SortableRow,
} from "./components/SortableList/index.js";
export { Switch } from "./components/Switch/index.js";
export type { SwitchProps } from "./components/Switch/index.js";
export { TabPanels } from "./components/TabPanels/index.js";
export type { TabPanelItem, TabPanelsProps } from "./components/TabPanels/index.js";
export { useDisclosureSet } from "./hooks/index.js";
export type { DisclosureOptions, DisclosureSet } from "./hooks/index.js";
export { useListSelection } from "./hooks/index.js";
export type { ListSelection } from "./hooks/index.js";
