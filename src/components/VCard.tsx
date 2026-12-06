"use client";

import type { CardProps } from "../types";
import { Card } from "./Card";

export const VCard = (props: CardProps) => <Card isVertical {...props} />;
