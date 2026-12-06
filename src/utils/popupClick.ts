import type { MouseEvent } from "react";

/**
 * A popup's `onClick`. React bubbles events from a portal to the React ancestors of the portal's owner, so without
 * this a click on a menu item also reaches, say, the clickable table row that holds the menu's trigger.
 */
export const stopPopupClick = (event: MouseEvent) => event.stopPropagation();
