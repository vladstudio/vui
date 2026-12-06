"use client";

import type { GroupProps } from "../types";
import { Group } from "./Group";

export const VGroup = (props: GroupProps) => <Group isVertical {...props} />;
