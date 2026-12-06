"use client";

import type { CarouselProps } from "../types";
import { jo } from "../utils/jo";
import { Button } from "./Button";
import { Group } from "./Group";
import { IconArrowSymbolLeft, IconArrowSymbolRight } from "./Icon";

export const Carousel = ({ items, state, loop = false, className, ...props }: CarouselProps) => {
  const [active, setActive] = state;
  const last = items.length - 1;

  const handlePrev = () => setActive(active > 0 ? active - 1 : loop ? last : 0);
  const handleNext = () => setActive(active < last ? active + 1 : loop ? 0 : last);

  return (
    <Group isRelative className={jo(["vui carousel", className])} {...props}>
      <Group
        isMax
        className="carousel-track"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {items.map((item, index) => (
          <Group key={index} className="carousel-slide">
            {item}
          </Group>
        ))}
      </Group>
      <Group className="carousel-nav carousel-nav-prev" z={10} isAbsolute>
        <Button disabled={!loop && active === 0} onClick={handlePrev}>
          <IconArrowSymbolLeft />
        </Button>
      </Group>
      <Group className="carousel-nav carousel-nav-next" z={10} isAbsolute>
        <Button disabled={!loop && active === last} onClick={handleNext}>
          <IconArrowSymbolRight />
        </Button>
      </Group>
    </Group>
  );
};
