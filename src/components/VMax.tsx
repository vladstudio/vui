"use client";

import type { GroupProps } from "../types";
import { Group } from "./Group";

export const VMax = (props: GroupProps) => <Group isMax isVertical {...props} />;
