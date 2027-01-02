import type { AlertDialogRootProps } from "@base-ui/react/alert-dialog";
import type { DialogRootProps } from "@base-ui/react/dialog";
import type { FieldRoot } from "@base-ui/react/field";
import type { FormProps as BaseFormProps } from "@base-ui/react/form";
import type { MenuRootProps } from "@base-ui/react/menu";
import type { NumberFieldRoot } from "@base-ui/react/number-field";
import type { PopoverPositionerProps, PopoverRootProps } from "@base-ui/react/popover";
import type { ToastRoot } from "@base-ui/react/toast";
import type { TooltipRootProps } from "@base-ui/react/tooltip";
import type {
  ButtonHTMLAttributes,
  ComponentType,
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  RefObject,
  TextareaHTMLAttributes,
} from "react";
import type { SIZE_SCALE } from "../utils/scale";

// ============================================================================
// Core Types
// ============================================================================

/** Font and control size scale (`size` prop). Every value has a `.size-*`
 *  class; deliberately no `none`/`half`/`full`: those belong to the spacing
 *  and width scales. */
export type SizePreset = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
/** Spacing scale for `pad` and `gap`. */
export type SpacingPreset = "none" | SizePreset;

/** A spacing preset, or an axis pair: `[vertical, horizontal]` for `pad`,
 *  `[row, column]` for `gap`. */
export type SpacingValue = SpacingPreset | [SpacingPreset, SpacingPreset];
/** Controlled-component state tuple: value plus a plain setter. A `useState` setter still assigns. */
export type StateTuple<T> = [T, (value: T) => void];

/** Discriminates single-select and multi-select state shapes with the `multiple` prop. */
export type MultiSelectState<TSingle, TMultiple = TSingle[]> =
  | { state: StateTuple<TSingle>; multiple?: false }
  | { state: StateTuple<TMultiple>; multiple: true };

/** Breakpoint-scoped value: `sm` applies at viewport width <= 768px (VUI's
 *  only breakpoint), `md` above. Plain values apply at all widths; a missing
 *  override falls back to the plain value, not the other breakpoint. */
export type Responsive<T> = T | { sm?: T; md?: T };

interface OptionBase {
  value: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Accessible name for icon-only options. */
  ariaLabel?: string;
}

// Shared Option Type
export interface BaseOption extends OptionBase {
  label: string;
}

// Option type that allows ReactNode labels (for ButtonGroup, etc.)
export interface RichOption extends OptionBase {
  label: ReactNode;
  tooltip?: ReactNode;
}

/** A width or height on VUI's scale (`SIZE_SCALE`): 0, steps of 22px (1-12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44,
 *  48, 52, 60, 64, 68, 74, 80), or fractional/full sizing. */
export type WidthValue = (typeof SIZE_SCALE)[number];

export type ZIndexValue = 10 | 20 | 30 | 40 | 50;

export type TextKind =
  | "default"
  | "muted"
  | "accent"
  | "info"
  | "success"
  | "danger"
  | "warning"
  | "primary"
  | "ai";
export type LineKind = "default" | "accent";

export interface LineProps {
  invisible?: boolean;
  kind?: LineKind;
}

export type ButtonKind =
  | "default"
  | "primary"
  | "primary-danger"
  | "bordered"
  | "ghost"
  | "link"
  | "info"
  | "success"
  | "danger"
  | "ai"
  | "ai-primary"
  | "ai-ghost";
export type CardKind =
  | "default"
  | "elevated"
  | "muted"
  | "bordered"
  | "secondary"
  | "accent"
  | "danger"
  | "info"
  | "success"
  | "ghost"
  | "ai";
export type InputKind = "default" | "bordered" | "secondary" | "ghost";
export type JustifyValue = "start" | "center" | "end" | "between" | "around" | "evenly";
export type AlignValue = "start" | "center" | "end" | "stretch";
export type WrapValue = "pre" | "code" | "text" | "none" | "overflow";
export type TextBgType = "accent" | "muted" | "info" | "success" | "danger";

// ============================================================================
// Base UI Props
// ============================================================================

export interface BaseStyleProps {
  size?: Responsive<SizePreset>;
  pad?: Responsive<SpacingValue>;
  w?: Responsive<WidthValue | null>;
  h?: WidthValue | null;
  min_w?: Responsive<WidthValue | null>;
  min_h?: WidthValue | null;
  max_w?: Responsive<WidthValue | null>;
  max_h?: WidthValue | null;
  gap?: Responsive<SpacingValue>;
  /** Hides via the `hidden` CSS class. Responsive on class-emitting
   *  components; not on `SplitPanel.show`, which unmounts. */
  show?: Responsive<boolean>;
  align?: AlignValue;
  justify?: JustifyValue;
  isCentered?: boolean;
  isMax?: boolean;
  isAbsoluteMax?: boolean;
  isRelative?: boolean;
  isAbsolute?: boolean;
  isPill?: boolean;
  /** @internal Component implementations use this as a fallback size. Consumers should use `size`. */
  defaultSize?: SizePreset;
  z?: ZIndexValue;
  noShrink?: boolean;
}

export interface BaseProps extends BaseStyleProps {
  className?: string;
  style?: CSSProperties;
}

// ============================================================================
// VUI Component Types
// ============================================================================

// Button Types
export interface ButtonBaseProps extends BaseProps {
  kind?: ButtonKind;
  isSelected?: boolean;
  /** Disabled but focusable and `aria-busy`, with a spinner over its content. */
  isPending?: boolean;
  focusableWhenDisabled?: boolean;
  children: ReactNode;
  ariaLabel?: string;
  wrap?: WrapValue;
  /** Flows in a line of text, such as a link in a sentence: inline, unpadded, in the text's size. */
  isInline?: boolean;
  /** Morph text transitions when the label changes. */
  morph?: boolean;
}

export interface ButtonProps
  extends
    ButtonBaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "kind"> {
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown;
  ref?: Ref<HTMLButtonElement>;
  as?: React.ElementType;
  href?: string;
  target?: string;
  download?: boolean | string;
}

// Group Types
export interface GroupProps extends BaseProps, HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
  /** Stack children vertically. Default false. */
  isVertical?: Responsive<boolean>;
  /** Reverse the order of the children, along the group's direction at each width. Default false. */
  isReversed?: boolean;
  /** Pull adjacent children together by a negative gap (`SizePreset`), since CSS `gap` cannot be negative. */
  overlap?: SizePreset;
  wrap?: boolean;
  justify?: JustifyValue;
  align?: AlignValue;
  disabled?: boolean;
  flex?: "auto" | "initial" | "none" | null;
  /** When true, this group acts as a hover boundary — hovering it, or keyboard focus inside it, reveals
   *  descendant groups with `showOnBoundaryHover={true}`. */
  isHoverBoundary?: boolean;
  /** When true, this group is only visible while any ancestor group with
   *  `isHoverBoundary={true}` is hovered or focused. Uses opacity transition. */
  showOnBoundaryHover?: boolean | null;
  /** The reverse of `showOnBoundaryHover`: hidden while hovering the boundary. */
  hideOnBoundaryHover?: boolean;
  /** CSS transition string applied to the group's style, e.g. `"opacity 0.2s ease"`. */
  transition?: string;
  /** When true, draws a subtle, non-layout-affecting rippling outline around the group. */
  ripple?: boolean;
  /** Sticks to the top of the nearest scrolling ancestor, below a `ScrollArea`'s fade, while its parent is in view. */
  isSticky?: boolean;
  /** The element to render, for semantics: a landmark, a list, a live region. Interactive elements are `Button`s. */
  as?: GroupElement;
}

export type GroupElement =
  | "div"
  | "main"
  | "section"
  | "article"
  | "aside"
  | "blockquote"
  | "header"
  | "footer"
  | "nav"
  | "ul"
  | "ol"
  | "li"
  | "output"
  | "label";

// Card Types
export interface CardProps extends GroupProps {
  kind?: CardKind;
  isSelected?: boolean;
  /** Shows a bordered card's border while hovered or holding keyboard focus. */
  isHoverBordered?: boolean;
}

// Split Types
export type SplitNumeric = Exclude<WidthValue, "third" | "half" | "full">;
export type SplitSize = `${number}px` | `${number}fr`;

export interface SplitPanel {
  id: string;
  content: ReactNode;
  defaultSize?: SplitSize;
  min_w?: SplitNumeric;
  max_w?: SplitNumeric;
  /** A `px` panel's largest share of the group's width, such as `0.5`; it narrows with the group. */
  maxFraction?: number;
  /** Locks the gutters beside the panel, such as while a side rail is collapsed; its size bounds still apply. */
  isFixed?: boolean;
  /** Floats over the end of the group without taking a grid track or gutter while keeping DOM and saved width. */
  isFloating?: boolean;
  show?: boolean;
  /** Keeps hidden panel DOM mounted while `show` is false. */
  keepMounted?: boolean;
  storageId?: string;
}

export interface SplitGroupProps {
  id?: string;
  panels: SplitPanel[];
  className?: string;
  /** Visual gap between panels. Defaults to a compact 12px split gutter. */
  gap?: SpacingPreset;
  /** Below 768px, shows only this panel. */
  mobileActiveId?: string;
  /** Below 768px, stacks these panels in one column in this order and hides the others; wins over `mobileActiveId`. */
  mobileStack?: string[];
  showLine?: boolean;
}

// Input Types
export interface InputProps
  extends
    BaseProps,
    Omit<
      InputHTMLAttributes<HTMLInputElement>,
      "value" | "onChange" | "size" | "defaultValue" | "className"
    > {
  ref?: Ref<HTMLInputElement>;
  kind?: InputKind;
  label?: string;
  state?: StateTuple<string>;
  defaultValue?: string;
  hint?: string;
  /** Validation error message; renders via Field.Error when set. */
  error?: ReactNode;
  validate?: FieldRoot.Props["validate"];
  validationMode?: FieldRoot.Props["validationMode"];
  actions?: InputActions;
  ariaLabel?: string;
  groupProps?: Partial<GroupProps>;
  /** Monospace text, for code, IDs and keys. */
  isMono?: boolean;
  /** Rendered inside the field's box, before the text, such as a search icon. */
  leftSlot?: ReactNode;
  /** Rendered inside the field's box, after the text, such as a clear button. */
  rightSlot?: ReactNode;
}

// Select Types
export type SelectOption = RichOption | { value: null; label: ReactNode };

export interface SelectOptionGroup {
  label: ReactNode;
  options: SelectOption[];
}

export type SelectProps = BaseProps & {
  options: (SelectOption | SelectOptionGroup)[];
  placeholder?: string;
  disabled?: boolean;
  size?: Responsive<SizePreset>;
  /** Shown above the trigger and names it. */
  label?: string;
  /** Shown under the trigger and describes it. */
  hint?: string;
  /** Field name for Form integration and validation. */
  name?: string;
  /** Validation error message; renders via Field.Error when set. */
  error?: ReactNode;
  /** Names the trigger when there's no `label`. */
  ariaLabel?: string;
  buttonProps?: Partial<ButtonProps>;
  /** Single select only: a field at the top of the popup filters options by their string labels. */
  filterable?: boolean;
} & MultiSelectState<string | null, string[]>;

// Shared Panel Item Type
export interface PanelItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
  /** Names the tab for screen readers when its label is icon-only, such as text hidden on small screens. */
  ariaLabel?: string;
}

// Accordion Types
export type AccordionProps = BaseProps & {
  items: PanelItem[];
  disabled?: boolean;
  cardProps?: Partial<CardProps>;
  expandedCardProps?: Partial<CardProps>;
  panelProps?: Partial<GroupProps>;
  showLine?: boolean;
  showCaret?: boolean;
  size?: Responsive<SizePreset>;
  /** Expands collapsed panels automatically when browser find-in-page matches inside them. */
  hiddenUntilFound?: boolean;
  /** Keeps collapsed panel DOM mounted while closed. */
  keepMounted?: boolean;
} & MultiSelectState<string>;

// Collapsible Types
export interface CollapsibleProps extends BaseProps {
  state?: StateTuple<boolean>;
  defaultOpen?: boolean;
  disabled?: boolean;
  /** Opens and closes without the height animation. */
  isInstant?: boolean;
  trigger: ReactNode;
  size?: SizePreset;
  /** Expands the panel automatically when browser find-in-page matches inside it. */
  hiddenUntilFound?: boolean;
  /** Keeps the panel DOM mounted while closed. */
  keepMounted?: boolean;
  children: ReactNode;
}

// Tabs Types
/** One tab: a selectable value with its label. The content it selects is the consumer's to render. */
export interface TabItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Names the tab for screen readers when its label is icon-only, such as text hidden on small screens. */
  ariaLabel?: string;
}

/** A row of tabs that selects a value, as a single-select `ButtonGroup` does; it renders no panels. */
export interface TabsProps extends BaseProps {
  items: TabItem[];
  state: StateTuple<string>;
  ariaLabel?: string;
  /** Tabs share the row's width equally. */
  isFill?: boolean;
}

// Simple Component Types
export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  size?: Responsive<SizePreset>;
  kind?: TextKind;
  bg?: TextBgType;
  isBold?: boolean;
  isMono?: boolean;
  isCentered?: boolean;
  isInline?: boolean;
  isBalanced?: boolean;
  wrap?: WrapValue;
  /** Clamp text to N lines (1–4) with an ellipsis. */
  clamp?: 1 | 2 | 3 | 4;
  /** Morph text transitions when the content changes. */
  morph?: boolean;
  className?: string;
}

// Truncate Types
export type TruncateAt = "end" | "start" | "middle";

export interface TruncateProps {
  children: ReactNode;
  at?: TruncateAt;
  className?: string;
  /** A tooltip shown only while the text is cut off: `true` repeats the children. */
  tooltip?: ReactNode;
}

// Checkbox Types
export interface CheckboxProps extends BaseProps {
  id: string;
  /** Not responsive: drives the control's inline `--size-*` box size. */
  size?: SizePreset;
  name?: string;
  state?: StateTuple<boolean>;
  defaultChecked?: boolean;
  hint?: string;
  children?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  indeterminate?: boolean;
  value?: string;
  ariaLabel?: string;
  highlightSelected?: boolean;
  isSelected?: boolean;
  cardProps?: CardProps;
  /** When true the Card is static (not a row-wide click target); only the control toggles. Default false. */
  isStatic?: boolean;
}

// ButtonGroup Types
export type ButtonGroupProps<T extends string = string> = BaseProps & {
  options: RichOption[];
  /** Names the group, above it. */
  label?: ReactNode;
  /** Muted text under the group. */
  hint?: ReactNode;
  /** Names the group when it has no `label`. */
  ariaLabel?: string;
  disabled?: boolean;
  isVertical?: boolean;
  buttonProps?: Partial<ButtonProps>;
  isSegmented?: boolean;
  /** Where option tooltips open. Defaults to the tooltip's own default, above. */
  tooltipSide?: TooltipProps["side"];
} & ({ state: StateTuple<T>; multiple?: false } | { state: StateTuple<string[]>; multiple: true });

export interface SpinnerProps extends BaseProps, HTMLAttributes<HTMLSpanElement> {
  disabled?: boolean;
}

export type NoteKind = "info" | "success" | "warning" | "danger" | "muted";

export interface NoteProps extends BaseProps, HTMLAttributes<HTMLDivElement> {
  kind?: NoteKind;
  /** Replaces the kind's icon. */
  icon?: ReactNode;
  children: ReactNode;
}

// Badge Types
export type BadgeKind = "success" | "accent" | "muted" | "info" | "danger" | "warning" | "ai";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  kind?: BadgeKind;
  isPill?: boolean;
  isBordered?: boolean;
  size?: SizePreset;
  /** Leads the label; replaces the dot bullet. */
  icon?: ReactNode;
  /** Names a badge without text, such as a status circle, which then reads as an image of that name. */
  ariaLabel?: string;
  /** Lets the badge shrink in its row and cut its label with an ellipsis, as a long name needs. */
  truncate?: boolean;
  /** Caps the badge's width; with `truncate`, a longer label ends in an ellipsis. */
  max_w?: WidthValue;
  /** Morph text transitions when the badge label changes. */
  morph?: boolean;
  className?: string;
  children?: ReactNode;
}

// Icon Types
export interface IconProps {
  /** Icons share the Badge palette so badge/icon pairings stay visually coherent. */
  kind?: BadgeKind;
  /** Ignore `kind` and inherit the parent's `color` (CSS currentColor). */
  useCurrentColor?: boolean;
  isInline?: boolean;
  size?: SizePreset;
  strokeWidth?: number;
  /** Two-tone: draw the icon's secondary strokes at reduced opacity. */
  isDuo?: boolean;
  className?: string;
  style?: CSSProperties;
}

// Chip Types
export interface ChipProps {
  text: string;
  size?: Responsive<SizePreset>;
  disabled?: boolean;
  isInline?: boolean;
  onRemove: () => void;
}

// Switch Types
export interface SwitchProps extends BaseProps {
  id: string;
  /** Not responsive: drives the control's inline `--size-*` font size. */
  size?: SizePreset;
  name?: string;
  state?: StateTuple<boolean>;
  defaultChecked?: boolean;
  children?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  value?: string;
  ariaLabel?: string;
  highlightSelected?: boolean;
  isSelected?: boolean;
  cardProps?: CardProps;
  /** When true the Card is static (not a row-wide click target); only the control toggles. Default false. */
  isStatic?: boolean;
}

// CheckboxGroup Types
export interface CheckboxGroupProps extends BaseProps {
  /** Prefix of the checkboxes' ids. Default a generated one. */
  idPrefix?: string;
  options: RichOption[];
  /** Names the group, above it. */
  label?: ReactNode;
  /** Muted text under the group. */
  hint?: ReactNode;
  /** Names the group when it has no `label`. */
  ariaLabel?: string;
  state: StateTuple<string[]>;
  defaultValue?: string[];
  name?: string;
  disabled?: boolean;
  allValues?: string[];
  children?: ReactNode;
  allowEmpty?: boolean;
  showSelectButton?: boolean;
  showOnlyButton?: boolean;
  indeterminateValues?: string[];
  showCheckedFirst?: boolean;
  highlightSelected?: boolean;
  cardProps?: CardProps;
  /** When true each row Card is static (not a row-wide click target); only the control toggles. Default false. */
  isStatic?: boolean;
  /** Not responsive: forwarded to `Checkbox`, whose control box size is inline. */
  size?: SizePreset;
}

// Dialog Types
/** Controls modal behavior: `true` includes backdrop + focus trap, `"trap-focus"` traps focus without backdrop. */
export type ModalMode = boolean | "trap-focus";

/** Element to focus when an overlay opens/closes (see Base UI's popups). `false` skips the focus move. */
export type FocusTarget =
  | boolean
  | RefObject<HTMLElement | null>
  | ((interactionType: string) => boolean | HTMLElement | null | undefined);

export interface DialogProps<Payload = unknown> extends BaseProps {
  state?: StateTuple<boolean>;
  defaultOpen?: boolean;
  modal?: ModalMode;
  dismissible?: boolean;
  /** Detached handle created by `createDialogHandle()`, for opening the dialog from external `DialogTrigger`s. */
  handle?: DialogRootProps<Payload>["handle"];
  children?: ReactNode | ((arg: { payload: Payload | undefined }) => ReactNode);
  trigger?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** Element to focus on close. Defaults to the previously focused element. Pass `false` to skip. */
  finalFocus?: FocusTarget;
}

export interface DialogTriggerProps<Payload = unknown> {
  handle: DialogRootProps<Payload>["handle"];
  payload?: Payload;
  disabled?: boolean;
  children: ReactNode;
}

// AlertDialog Types
export interface AlertDialogProps<Payload = unknown> extends BaseProps {
  state?: StateTuple<boolean>;
  defaultOpen?: boolean;
  /** Detached handle created by `createAlertDialogHandle()`, for opening from external `AlertDialogTrigger`s. */
  handle?: AlertDialogRootProps<Payload>["handle"];
  children?: ReactNode | ((arg: { payload: Payload | undefined }) => ReactNode);
  trigger?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** Element to focus on close. Defaults to the previously focused element. Pass `false` to skip. */
  finalFocus?: FocusTarget;
}

export interface AlertDialogTriggerProps<Payload = unknown> {
  handle: AlertDialogRootProps<Payload>["handle"];
  payload?: Payload;
  disabled?: boolean;
  children: ReactNode;
}

// Toast Types
export interface ToastProps {
  children?: ReactNode;
  timeout?: number;
  limit?: number;
  swipeDirection?: ToastRoot.Props["swipeDirection"];
}

// Popover Types
export interface PopoverProps<Payload = unknown> {
  state?: StateTuple<boolean>;
  defaultOpen?: boolean;
  modal?: ModalMode;
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  /** Detached handle created by `createPopoverHandle()`, for sharing one popover across multiple `PopoverTrigger`s. */
  handle?: PopoverRootProps<Payload>["handle"];
  children?: ReactNode | ((arg: { payload: Payload | undefined }) => ReactNode);
  trigger?: ReactNode;
  side?: "top" | "bottom" | "left" | "right" | "inline-end" | "inline-start";
  align?: "start" | "center" | "end";
  /** Override the popup Card's props; `w: "full"` matches the anchor's width. */
  cardProps?: Partial<CardProps>;
  nativeButton?: boolean;
  anchor?: PopoverPositionerProps["anchor"];
  /** Forwarded to base-ui `Popover.Positioner`. `{ fallbackAxisSide: "none" }` keeps the popup above or below its
   *  trigger, never beside it, when neither side fits. */
  collisionAvoidance?: PopoverPositionerProps["collisionAvoidance"];
  /** Forwarded to base-ui `Popover.Positioner`. A rect boundary also caps the popup's width to the boundary's width. */
  collisionBoundary?: PopoverPositionerProps["collisionBoundary"];
  /** Forwarded to base-ui `Popover.Positioner`. */
  collisionPadding?: PopoverPositionerProps["collisionPadding"];
  ariaLabel?: string;
  /** Forwarded to base-ui `Popover.Popup`. `false` prevents moving focus into the
   *  popup on open (keeps focus in the trigger, e.g. for caret-anchored listboxes). */
  initialFocus?: boolean;
  /** Forwarded to base-ui `Popover.Popup`. `false` prevents moving focus when the
   *  popover closes. */
  finalFocus?: boolean;
}

export interface PopoverTriggerProps<Payload = unknown> {
  handle: PopoverRootProps<Payload>["handle"];
  payload?: Payload;
  disabled?: boolean;
  nativeButton?: boolean;
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

// Menu Types
export interface MenuItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "className"
> {
  onClick?: ButtonProps["onClick"];
  children: ReactNode;
  className?: string;
  size?: SizePreset;
  /** Marks the current choice, such as the active view or theme. */
  isSelected?: boolean;
  render?: React.ReactElement<{ className?: string }>;
  /** The text a filterable menu matches and keyboard navigation types; defaults to the rendered text. */
  label?: string;
  /** Whether a click closes the menu; default true. */
  closeOnClick?: boolean;
  /** A hotkey that does what the item does, or each of several, shown at its end. The menu doesn't listen for it. */
  kbd?: string | readonly string[];
}

export interface MenuCheckboxItemProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  closeOnClick?: boolean;
  className?: string;
  size?: SizePreset;
  kbd?: string | readonly string[];
  children: ReactNode;
}

export interface MenuRadioGroupProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  children: ReactNode;
}

export interface MenuRadioItemProps {
  value: string;
  disabled?: boolean;
  closeOnClick?: boolean;
  className?: string;
  size?: SizePreset;
  kbd?: string | readonly string[];
  children: ReactNode;
}

export interface MenuLinkItemProps {
  href: string;
  target?: string;
  rel?: string;
  disabled?: boolean;
  closeOnClick?: boolean;
  className?: string;
  size?: SizePreset;
  kbd?: string | readonly string[];
  children: ReactNode;
}

// Menu Types
export interface MenuProps<Payload = unknown> extends Pick<
  PopoverProps<Payload>,
  "side" | "align" | "cardProps" | "openOnHover" | "delay" | "closeDelay" | "ariaLabel"
> {
  trigger?: ReactNode;
  children: ReactNode | ((arg: { payload: Payload | undefined }) => ReactNode);
  /** Detached handle created by `createMenuHandle()`, for sharing one menu across multiple `MenuTrigger`s. */
  handle?: MenuRootProps<Payload>["handle"];
  /** Controlled open state; a menu is uncontrolled without it. */
  state?: StateTuple<boolean>;
  /** Render a filter input above the items that hides non-matching ones. */
  filterable?: boolean;
  noResultsMessage?: string;
}

export interface MenuTriggerProps<Payload = unknown> {
  handle: MenuRootProps<Payload>["handle"];
  payload?: Payload;
  disabled?: boolean;
  openOnHover?: boolean;
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

// ContextMenu Types
export interface ContextMenuProps {
  trigger: ReactNode;
  /** The items; a function builds them when the menu opens. */
  children: ReactNode | (() => ReactNode);
  cardProps?: Partial<CardProps>;
  state?: StateTuple<boolean>;
}

export interface ContextMenuItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "className" | "onClick"
> {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  size?: SizePreset;
  /** Whether a click closes the menu; default true. */
  closeOnClick?: boolean;
  /** A hotkey that does what the item does, or each of several, shown at its end. The menu doesn't listen for it. */
  kbd?: string | readonly string[];
}

// RadioGroup Types
export interface RadioGroupProps extends BaseProps {
  /** Prefix of the radios' ids. Default a generated one. */
  idPrefix?: string;
  options: RichOption[];
  /** Names the group, above it. */
  label?: ReactNode;
  /** Muted text under the group. */
  hint?: ReactNode;
  state: StateTuple<string>;
  defaultValue?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  ariaLabel?: string;
  /** Not responsive: drives the control's inline `--size-*` box size. */
  size?: SizePreset;
  highlightSelected?: boolean;
  cardProps?: CardProps;
  /** When true the Card is static (not a row-wide click target); only the control toggles. Default false. */
  isStatic?: boolean;
}

export type TableActiveMode = "none" | "row" | "cell";

export interface TableActive {
  activeRowId: string | number;
  activeColumn: string | null;
}

/** A row tint: the matching `--c-bg-*` colour, `--c-bg-secondary` for muted. */
export type TableRowKind = "muted" | "accent" | "info" | "success" | "warning" | "danger";

/** One group of a table's rows: a `<tbody>` sharing the table's columns and header. */
export interface TableGroup<TRow extends object = TableRow> {
  id: string | number;
  /** A header row spanning every column, such as the group's name, count and collapse toggle. None without it. */
  header?: ReactNode;
  /** Tints the header row. Default muted. */
  kind?: TableRowKind;
  /** The group's rows; a collapsed group passes none. */
  rows: TRow[];
  /** A last row spanning every column, such as a placeholder that loads the group's remaining rows. */
  footer?: ReactNode;
}

export interface TableRow {
  id?: string | number;
}

export interface TableSelectedRows<TRow extends object = TableRow> {
  /** Controlled IDs of rows selected by the checkbox column. Rows should have stable `id` values. */
  state: StateTuple<Array<string | number>>;
  /** Select every visible row when the header checkbox is mixed. By default a mixed selection clears. */
  selectAllWhenMixed?: boolean;
  /** Accessible label for each row checkbox. Defaults to "Select row". */
  ariaLabel?: (row: TRow) => string;
}

type TableCellRenderer<TRow> = (value: any, row: TRow) => ReactNode;

export interface TableProps<TRow extends object = TableRow> extends BaseProps {
  columns: Array<{
    value: string;
    label: ReactNode;
    /** Header text for cell mode when `label` is rich. */
    cellLabel?: string;
    /** The horizontal alignment of the column's header and cells, such as `end` for numbers. Default `start`. */
    align?: "start" | "center" | "end";
    className?: string;
    renderCell?: TableCellRenderer<TRow>;
    /** Override the table-level `truncateCells` for this column. Default: undefined (inherit). */
    truncate?: boolean;
    w?: WidthValue | null;
    min_w?: WidthValue | null;
    max_w?: WidthValue | null;
    sortField?: string;
    /** With table `resizable`: allow dragging this column's width. Default true. */
    resizable?: boolean;
    /** Hidden while the table's container is narrower than 768px, for columns whose content a row shows elsewhere
     *  when narrow, or can do without. */
    hideWhenNarrow?: boolean;
    /**
     * With `fixedLayout`: take the table's spare width, shared equally by every growing column; the table never
     * narrows below the columns' `w ?? min_w` total. Without one, the spare width spreads over every column.
     */
    grow?: boolean;
  }>;
  /** The rows, or none with `groups`. */
  rows?: TRow[];
  /** Rows in groups, each its own `<tbody>` with an optional header and footer row; instead of `rows`. With
   *  `isHeadSticky`, group headers stick under the table header. Not with `virtualized`. */
  groups?: TableGroup<TRow>[];
  hasHead?: boolean;
  activeMode?: TableActiveMode;
  activeState?: StateTuple<TableActive | null>;
  /** Adds a leading checkbox column for controlled multi-row selection. */
  selectedRows?: TableSelectedRows<TRow>;
  /** A row's right-click menu items, built when the menu opens. */
  contextMenu?: (row: TRow) => ReactNode;
  /** Tints a row's background, e.g. to mark rows that are the viewer's; undefined leaves it plain. */
  rowKind?: (row: TRow) => TableRowKind | undefined;
  /** A row's click action, or undefined for a row without one; rows with one show as clickable. Clicks on a link,
   *  button or field in the row don't run it, and shift-pressing the row doesn't select text. Not with `activeMode`. */
  rowAction?: (row: TRow) => ((event: React.MouseEvent<HTMLTableRowElement>) => void) | undefined;
  /** Wraps a row's `<tr>`, such as in a context menu that keeps its own state and dialogs. */
  wrapRow?: (row: TRow, tr: React.ReactElement) => ReactNode;
  size?: SizePreset;
  headSize?: SizePreset;
  pad?: SpacingValue;
  truncateCells?: boolean;
  sortBy?: string | null;
  order?: "asc" | "desc" | null;
  /** Server-side sort: `onSort(field, order)` fires when a column header is
   *  clicked. `order` is the direction the Table resolved from the current
   *  `sortBy` / `order` props (toggles between asc/desc on the same field). */
  onSort?: (field: string, order: "asc" | "desc") => void;
  max_w?: WidthValue | null;
  /** Use `table-layout: fixed` so column widths depend on the column specs, not
   *  cell content. Needed to align several sibling tables (e.g. grouped rows). */
  fixedLayout?: boolean;
  /** Drag handles on header right edges (last column excluded) to resize columns. Default false. */
  resizable?: boolean;
  /** Draw a separating line between rows. Default false. */
  rowLines?: boolean;
  /** Draw a separating line between columns. Default false. */
  columnLines?: boolean;
  /** Vertical alignment of body cells. Default: "top". */
  valign?: "top" | "middle" | "bottom";
  /** Render only the rows its nearest scrolling ancestor shows, measuring each as it renders. Throws without one. */
  virtualized?: boolean;
  /** In a container narrower than 480px, each row stacks its cells, each under its column's label. Default false. */
  isResponsive?: boolean;
  /** Header cells stick to the top of the nearest scrolling ancestor. Note: combining with `min_w` creates a horizontal scroll container that prevents sticking to an outer scroller. Default false. */
  isHeadSticky?: boolean;
  ariaLabel?: string;
}

// Carousel Types
export interface CarouselProps extends BaseProps {
  items: ReactNode[];
  state: StateTuple<number>;
  loop?: boolean;
}

// ScrollArea Types
export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface ScrollAreaProps extends BaseProps {
  children?: ReactNode;
  orientation?: ScrollAreaOrientation;
  /** Enables scrolling. Pass `{ sm, md }` to scroll only at one breakpoint without remounting children. */
  enabled?: Responsive<boolean>;
  /** Keeps the view at the bottom as content grows, until the reader scrolls up. Code that grows the content and moves the view itself dispatches a `scroll` event on `.scroll-area-viewport` to unpin it. */
  stickToBottom?: boolean;
  /** Keeps the view at the right as content grows, until the reader scrolls left. Code that grows the content and moves the view itself dispatches a `scroll` event on `.scroll-area-viewport` to unpin it. */
  stickToRight?: boolean;
  /** Fires (edge-triggered) when the viewport scrolls within `nearBottomThreshold` px of the bottom. Drives infinite-scroll lists. */
  onNearBottom?: () => void;
  /** Distance from the bottom (px) that triggers `onNearBottom`. Default 32 (matches the stick-to-bottom threshold): fires when the last row is effectively visible, not a viewport early. */
  nearBottomThreshold?: number;
  /** Content pinned below the viewport under a full-width line, such as a panel's Save row. The viewport scrolls only the children, so the footer never leaves the view and the children scroll under nothing. */
  footer?: ReactNode;
  /** Padding between the footer's line and content: a preset, or an axis pair. The line itself stays full width. */
  footerPad?: Responsive<SpacingValue>;
  fade?: boolean;
}

// Tooltip Types
export interface TooltipProps<Payload = unknown> {
  children?: ReactNode;
  content?: ReactNode | ((arg: { payload: Payload | undefined }) => ReactNode);
  side?: "top" | "right" | "bottom" | "left";
  /** Open delay in ms for this trigger, overriding `TooltipProvider`. */
  delay?: number;
  /** Close delay in ms for this trigger, overriding `TooltipProvider`. */
  closeDelay?: number;
  /** Renders a small arrow pointing at the trigger. */
  showArrow?: boolean;
  /** Detached handle created by `createTooltipHandle()`, for sharing one tooltip across multiple `TooltipTrigger`s. */
  handle?: TooltipRootProps<Payload>["handle"];
  /** Wraps content in `Tooltip.Viewport` for smooth transitions between detached triggers. */
  useViewport?: boolean;
}

export interface TooltipTriggerProps<Payload = unknown> {
  handle: TooltipRootProps<Payload>["handle"];
  payload?: Payload;
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

export interface TooltipProviderProps {
  children?: ReactNode;
  delay?: number;
  closeDelay?: number;
  timeout?: number;
}

// CopyButton Types
export interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "children"> {
  data: string;
  name?: string;
  showTooltip?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
  /** Not responsive: drives the fallback copy icon's pixel size. */
  size?: SizePreset;
}

// Calendar Types
/** ISO 8601 date string (YYYY-MM-DD). */
export type DateISO = string;

export interface CalendarProps extends BaseProps {
  selectedDate?: DateISO | null;
  selectedDateEnd?: DateISO | null;
  onSelectDate?: (date: DateISO) => void;
  disableBefore?: DateISO;
  disableAfter?: DateISO;
}

// DatePicker Types
export interface DatePickerProps extends BaseProps {
  ref?: Ref<HTMLInputElement>;
  state: StateTuple<DateISO | null>;
  disabled?: boolean;
  label?: string;
  hint?: string;
  name?: string;
  id?: string;
  disableBefore?: DateISO;
  disableAfter?: DateISO;
  placeholder?: string;
  toggleOnFocus?: boolean;
  onSelectDate?: (date: DateISO) => void;
  ariaLabel?: string;
}

// Combobox Types
export interface ComboboxOptionGroup {
  label: ReactNode;
  items: BaseOption[] | string[];
}

export type ComboboxProps = BaseProps & {
  kind?: InputKind;
  items: BaseOption[] | string[] | ComboboxOptionGroup[];
  placeholder?: string;
  label?: string;
  hint?: string;
  /** Field name for Form integration and validation. */
  name?: string;
  /** Validation error message; renders via Field.Error when set. */
  error?: ReactNode;
  disabled?: boolean;
  actions?: InputActions;
  noResultsMessage?: string;
  ariaLabel?: string;
  groupProps?: Partial<GroupProps>;
  isLoading?: boolean;
  /** Shows a clear button inside the input when a value is selected. */
  isClearable?: boolean;
  /** Focuses the field once it mounts. */
  autoFocus?: boolean;
  /** Highlights the first match as you type so Enter picks it. Default `true`. */
  autoHighlight?: boolean;
  renderItem?: (item: BaseOption) => ReactNode;
  onInputChange?: (value: string) => void;
  /**
   * Custom item filter for the typed query. Pass `null` to disable the built-in
   * label filtering, e.g. when the items are already filtered server-side.
   */
  filter?: null | ((item: BaseOption, query: string) => boolean);
  /**
   * Shows the list under the field instead of in a popup, for a picker that already sits in a popover or menu.
   * The field is only the query: a pick leaves it as typed. Multiple selection shows a checkbox on each item.
   */
  isInline?: boolean;
  /** Inline multiple selection: values whose checkbox shows a dash, such as a tag only some selected records have. */
  indeterminateValues?: string[];
  /** Offers to create the typed query when no item matches it, by click or Enter. */
  onCreate?: (query: string) => void;
  /** The create entry's text before the quoted query. Default "Create". */
  createLabel?: string;
} & MultiSelectState<string, string[]>;

// InputActions Types
export type InputActions = Record<string, () => void>;

/** @internal Used by the InputActions component. Not a stable public API. */
export interface InputActionsProps {
  actions: InputActions;
  size?: Responsive<SizePreset>;
}

/** @internal Internal layout wrapper: label row + hint, with base-ui Field association. */
export interface FieldShellProps {
  label?: string;
  hint?: string;
  name?: string;
  /** Validation error message; renders via Field.Error when set. */
  error?: ReactNode;
  validate?: FieldRoot.Props["validate"];
  validationMode?: FieldRoot.Props["validationMode"];
  validationDebounceTime?: number;
  actions?: InputActions;
  size?: Responsive<SizePreset>;
  groupProps?: Partial<GroupProps>;
  children: ReactNode;
}

// Kbd Types
export interface KbdProps extends BaseProps {
  size?: SizePreset;
  pad?: SpacingPreset;
  className?: string;
  children: ReactNode;
}

// NumberField Types
export type NumberFieldKind = "default" | "bordered" | "secondary";

export interface NumberFieldProps extends BaseProps {
  ref?: Ref<HTMLInputElement>;
  kind?: NumberFieldKind;
  state: StateTuple<number | null>;
  label?: string;
  hint?: string;
  /** Shown while the value is `null`, such as what an empty field means ("No limit"). */
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** When true, renders a grip icon beside the field for click-drag scrubbing. */
  scrub?: boolean;
  name?: string;
  ariaLabel?: string;
  error?: ReactNode;
  validate?: FieldRoot.Props["validate"];
  validationMode?: FieldRoot.Props["validationMode"];
  /** Number formatting options passed to `Intl.NumberFormat`. */
  format?: NumberFieldRoot.Props["format"];
  /** BCP 47 locale tag for number formatting. */
  locale?: string;
  /** Step increment when holding Alt/Option. */
  smallStep?: number;
  /** Step increment when holding Shift. */
  largeStep?: number;
  /** Snaps typed values to the nearest `step` multiple on blur/commit. */
  snapOnStep?: boolean;
  /** Allows values outside `[min, max]` without clamping on commit. */
  allowOutOfRange?: boolean;
  onValueCommitted?: NumberFieldRoot.Props["onValueCommitted"];
  className?: string;
  groupProps?: Partial<GroupProps>;
}

// Form Types
export interface FormProps extends BaseProps, Omit<BaseFormProps, "className" | "style"> {
  className?: string;
}

// Meter Types
export type MeterKind = "default" | "accent" | "success" | "warning" | "danger";

export interface MeterProps extends BaseProps, Omit<HTMLAttributes<HTMLDivElement>, "className"> {
  value: number;
  min?: number;
  max?: number;
  label?: ReactNode;
  /** Formatting options passed to `Intl.NumberFormat` for the displayed value. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  showValue?: boolean;
  kind?: MeterKind;
}

// Movable Types
export type MovableGripPosition = "left" | "right" | "none";

export interface MovableProps<T> extends BaseProps {
  state: StateTuple<T[]>;
  disabled?: boolean;
  grip?: MovableGripPosition;
  itemContent: (item: T, index: number) => ReactNode;
  itemNestedContent?: (item: T, index: number) => ReactNode;
  itemKind?: (item: T, index: number) => CardKind;
  itemClassName?: (item: T, index: number) => string;
  onChange?: (items: T[]) => void;
}

// Markdown Types
export interface MarkdownProps {
  md: string;
  className?: string;
  copyable?: boolean;
  singleFontSize?: boolean;
  /** Renders inline code outside links, given its text and the element it renders as by default; keep it stable, as Markdown is memoized. */
  renderCode?: (code: string, defaultContent: ReactNode) => ReactNode;
  /** Renders a run of plain text, such as a paragraph's, but not code or a link's label; keep it stable, like `renderCode`. */
  renderText?: (text: string) => ReactNode;
  /** Renders a link, given its `href` as written and its label, or nothing for the default link; keep it stable, like `renderCode`. */
  renderLink?: (href: string, children: ReactNode) => ReactNode;
  /** Renders a fenced code block, given its text and language, or nothing for the default block; keep it stable, like `renderCode`. */
  renderCodeBlock?: (code: string, language?: string) => ReactNode;
  /** An image's URL, given its `src` as written; keep it stable, like `renderCode`. */
  imageSrc?: (src: string) => string;
  /** Stabilizes trailing unclosed syntax and animates newly arrived words while streaming. */
  isStreaming?: boolean;
}

// Code Types
export interface CodeProps extends Omit<TextProps, "as"> {
  code: string;
  /** A language name or file extension, such as a Markdown fence's `ts`; unset or unknown stays plain. */
  language?: string;
}

// Timeline Types
/** A `createIcon` icon, the only thing a timeline marker draws. */
export type VuiIcon = ComponentType<IconProps> & { isIcon: true };

export interface TimelineItem {
  key?: string;
  /** The marker's color. Default `muted`. */
  kind?: BadgeKind;
  /** Drawn in a circle as tall as the title's line; without one, the marker is a dot. */
  icon?: VuiIcon;
  /** Inline content in the timeline's title type: text, a link, an inline badge. The marker centers on its first line. */
  title: ReactNode;
  /** A muted line under the title, such as when and by whom. */
  meta?: ReactNode;
  /** Anything, under the title and meta. */
  content?: ReactNode;
  /** Makes the title and meta a ghost button, whose padding bleeds past the text so the text keeps its place. */
  buttonProps?: Omit<ButtonProps, "children" | "kind" | "className">;
}

export interface TimelineProps
  extends
    Omit<BaseProps, "size" | "defaultSize" | "gap">,
    Omit<HTMLAttributes<HTMLOListElement>, "className" | "style" | "title"> {
  items: TimelineItem[];
  /**
   * Not responsive: picks the marker icon's pixel size. Titles and markers follow it, and content inherits it; `md`
   * also widens the gap between a title and its content: `xs` for narrow panels, `sm` (default) for short entries
   * such as an activity feed, `md` for long items such as articles.
   */
  size?: "xs" | "sm" | "md";
  /** Gap between items, on the spacing scale. Default `lg`. */
  gap?: SpacingPreset;
}

// Textarea Types
export interface TextareaProps
  extends
    BaseProps,
    Omit<
      TextareaHTMLAttributes<HTMLTextAreaElement>,
      "value" | "onChange" | "defaultValue" | "className"
    > {
  ref?: Ref<HTMLTextAreaElement>;
  kind?: InputKind;
  label?: string;
  /** Names the field when it has no `label`. */
  ariaLabel?: string;
  state?: StateTuple<string>;
  defaultValue?: string;
  hint?: string;
  /** Validation error message; renders via Field.Error when set. */
  error?: ReactNode;
  validate?: FieldRoot.Props["validate"];
  validationMode?: FieldRoot.Props["validationMode"];
  actions?: InputActions;
  /** Default true: grows with the content up to a cap, from a minimum of `rows` lines. */
  autoHeight?: boolean;
  isMono?: boolean;
  groupProps?: Partial<GroupProps>;
  topSlot?: ReactNode;
  bottomSlot?: ReactNode;
}
