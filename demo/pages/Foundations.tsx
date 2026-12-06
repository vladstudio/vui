import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Group,
  IconHeart,
  IconSparkle,
  IconStar,
  Line,
  Max,
  Text,
  VCard,
  VGroup,
  VMax,
  type CardKind,
} from "../../src";

const SWATCH_GROUPS = [
  {
    title: "Surfaces & Borders",
    tokens: [
      { name: "--c-bg-page", label: "Page" },
      { name: "--c-bg", label: "Surface / Card" },
      { name: "--c-bg-dialog", label: "Dialog" },
      { name: "--c-bg-hover", label: "Hover" },
      { name: "--c-bg-secondary", label: "Secondary" },
      { name: "--c-bg-muted", label: "Muted" },
      { name: "--c-border-default", label: "Border Default" },
      { name: "--c-border-muted", label: "Border Muted" },
    ],
  },
  {
    title: "Brand & Accent (vlad.studio)",
    tokens: [
      { name: "--c-bg-primary", label: "Primary (Teal)" },
      { name: "--c-bg-primary-hover", label: "Primary Hover" },
      { name: "--c-text-accent", label: "Accent Text" },
      { name: "--c-bg-accent", label: "Accent Surface" },
      { name: "--c-border-accent", label: "Accent Border" },
      { name: "--c-outline", label: "Focus Outline" },
    ],
  },
  {
    title: "Semantic",
    tokens: [
      { name: "--c-text-default", label: "Text Default" },
      { name: "--c-text-muted", label: "Text Muted" },
      { name: "--c-bg-success", label: "Success Bg" },
      { name: "--c-text-success", label: "Success Text" },
      { name: "--c-bg-info", label: "Info Bg" },
      { name: "--c-text-info", label: "Info Text" },
      { name: "--c-bg-warning", label: "Warning Bg" },
      { name: "--c-text-warning", label: "Warning Text" },
      { name: "--c-bg-danger", label: "Danger Bg" },
      { name: "--c-text-danger", label: "Danger Text" },
      { name: "--c-bg-ai", label: "Alt / AI Bg" },
      { name: "--c-text-ai", label: "Alt / AI Text" },
    ],
  },
];

export const ColorsPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Colors & Tokens
    </Text>

    {SWATCH_GROUPS.map((group) => (
      <VGroup key={group.title} gap="md">
        <Text size="md" isBold>
          {group.title}
        </Text>
        <div className="demo-swatch-grid">
          {group.tokens.map((t) => (
            <VCard key={t.name} kind="bordered" pad="sm" gap="sm">
              <div className="demo-swatch-chip" style={{ background: `var(${t.name})` }} />
              <VGroup gap="xs">
                <Text size="xs" isBold>
                  {t.label}
                </Text>
                <Text size="xs" isMono kind="muted">
                  {t.name}
                </Text>
              </VGroup>
            </VCard>
          ))}
        </div>
      </VGroup>
    ))}
  </VGroup>
);

export const GroupPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Group, VGroup, Max & VMax
    </Text>

    <VCard kind="bordered" pad="lg" gap="md">
      <Text size="md" isBold>
        Horizontal Group (gap=&quot;md&quot;, align=&quot;center&quot;)
      </Text>
      <Group gap="md" align="center" wrap>
        <Card kind="secondary" pad="md">
          Item 1
        </Card>
        <Card kind="secondary" pad="md">
          Item 2
        </Card>
        <Card kind="accent" pad="md">
          Item 3
        </Card>
      </Group>
    </VCard>

    <VCard kind="bordered" pad="lg" gap="md">
      <Text size="md" isBold>
        Justify & Max (flex: 1)
      </Text>
      <Group gap="md" align="center">
        <Card kind="secondary" pad="sm">
          Fixed Left
        </Card>
        <Max>
          <Card kind="accent" pad="sm" isCentered>
            Max (grows to fill remaining space)
          </Card>
        </Max>
        <Card kind="secondary" pad="sm">
          Fixed Right
        </Card>
      </Group>
      <Line />
      <Group justify="between" align="center">
        <Text isBold>justify=&quot;between&quot;</Text>
        <Group gap="sm">
          <Badge kind="info">Left</Badge>
          <Badge kind="success">Right</Badge>
        </Group>
      </Group>
    </VCard>

    <VCard kind="bordered" pad="lg" gap="md">
      <Text size="md" isBold>
        VGroup & VMax
      </Text>
      <VGroup
        gap="sm"
        h={8}
        pad="sm"
        style={{ border: "1px dashed var(--c-border-default)", borderRadius: 6 }}
      >
        <Card kind="secondary" pad="xs">
          Header
        </Card>
        <VMax
          justify="center"
          align="center"
          style={{ background: "var(--c-bg-accent)", borderRadius: 4 }}
        >
          <Text size="xs" kind="accent">
            VMax fills vertical height
          </Text>
        </VMax>
        <Card kind="secondary" pad="xs">
          Footer
        </Card>
      </VGroup>
    </VCard>
  </VGroup>
);

const CARD_KINDS: CardKind[] = [
  "default",
  "bordered",
  "secondary",
  "muted",
  "accent",
  "info",
  "success",
  "danger",
  "ai",
  "elevated",
];

export const CardPage = () => {
  const [clicks, setClicks] = useState(0);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Card & VCard
      </Text>

      <Group gap="md" wrap>
        {CARD_KINDS.map((kind) => (
          <VCard key={kind} kind={kind} pad="lg" gap="xs" w={10}>
            <Text isBold>{kind}</Text>
            <Text size="xs" kind="muted">
              VCard kind=&quot;{kind}&quot;
            </Text>
          </VCard>
        ))}
      </Group>

      <VGroup gap="md">
        <Text size="md" isBold>
          Interactive Card
        </Text>
        <Card
          kind="default"
          pad="lg"
          gap="md"
          align="center"
          onClick={() => setClicks((c) => c + 1)}
        >
          <IconHeart size="lg" kind="accent" />
          <VGroup isMax gap="xs">
            <Text isBold>Clickable Card</Text>
            <Text size="xs" kind="muted">
              Click anywhere on this card — clicked {clicks} time{clicks === 1 ? "" : "s"}.
            </Text>
          </VGroup>
          <Badge kind="accent">{clicks}</Badge>
        </Card>
      </VGroup>
    </VGroup>
  );
};

export const ResponsivePage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Responsive Props
    </Text>

    <VCard kind="bordered" pad={{ sm: "md", md: "xl" }} gap={{ sm: "sm", md: "lg" }}>
      <Group gap="sm" align="center">
        <IconSparkle kind="accent" />
        <Text size={{ sm: "md", md: "lg" }} isBold>
          Adaptive Padding, Gap & Direction
        </Text>
      </Group>

      <Group isVertical={{ sm: true, md: false }} gap={{ sm: "sm", md: "lg" }}>
        <VCard kind="accent" pad={{ sm: "sm", md: "lg" }} isMax gap="xs">
          <Text isBold>Column A</Text>
          <Text size="xs" kind="muted">
            Stacks vertically on &le;768px, sits side-by-side on desktop.
          </Text>
        </VCard>
        <VCard kind="info" pad={{ sm: "sm", md: "lg" }} isMax gap="xs">
          <Text isBold>Column B</Text>
          <Text size="xs" kind="muted">
            Uses isVertical=&#123;&#123; sm: true, md: false &#125;&#125;.
          </Text>
        </VCard>
      </Group>

      <Group gap="sm" align="center">
        <Card kind="success" pad="sm" show={{ sm: false, md: true }}>
          <Group gap="xs" align="center">
            <IconStar size="xs" kind="success" />
            <Text size="xs" kind="success">
              Visible on Desktop (md) only
            </Text>
          </Group>
        </Card>
        <Card kind="accent" pad="sm" show={{ sm: true, md: false }}>
          <Text size="xs" kind="accent">
            Visible on Mobile (sm) only
          </Text>
        </Card>
        <Button kind="bordered" size={{ sm: "md", md: "sm" }}>
          Responsive Button Size
        </Button>
      </Group>
    </VCard>
  </VGroup>
);
