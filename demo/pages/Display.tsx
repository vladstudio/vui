import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Chip,
  Code,
  Group,
  IconArrowRight,
  IconBell,
  IconBookmark,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconCode,
  IconCopy,
  IconDownload,
  IconEye,
  IconFilter,
  IconFolder,
  IconGlobe,
  IconHeart,
  IconLink,
  IconLock,
  IconMoon,
  IconPlus,
  IconSliders,
  IconSparkle,
  IconStar,
  IconSun,
  IconTag,
  IconTrash,
  IconUser,
  IconX,
  Input,
  Line,
  Markdown,
  Meter,
  Note,
  ScrollArea,
  Spinner,
  Table,
  Text,
  Timeline,
  VCard,
  VGroup,
  VLine,
  type BadgeKind,
  type NoteKind,
  type TextKind,
} from "../../src";

const BADGE_KINDS: BadgeKind[] = ["accent", "info", "success", "warning", "danger", "ai", "muted"];
const BADGE_STATUSES: Array<{ label: string; kind: BadgeKind }> = [
  { label: "Queued", kind: "muted" },
  { label: "Running", kind: "info" },
  { label: "Completed", kind: "success" },
];

export const BadgePage = () => {
  const [statusIndex, setStatusIndex] = useState(0);
  const [count, setCount] = useState(8);
  const status = BADGE_STATUSES[statusIndex]!;

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Badge
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Text isBold>Default (Soft)</Text>
        <Group gap="sm" wrap>
          {BADGE_KINDS.map((kind) => (
            <Badge key={kind} kind={kind}>
              {kind}
            </Badge>
          ))}
        </Group>
        <Line />
        <Text isBold>Bordered Pill</Text>
        <Group gap="sm" wrap>
          {BADGE_KINDS.map((kind) => (
            <Badge key={kind} kind={kind} isBordered isPill>
              {kind}
            </Badge>
          ))}
        </Group>
        <Line />
        <Text isBold>Morph</Text>
        <Group gap="sm" align="center" wrap>
          <Badge kind={status.kind} isPill morph>
            {status.label}
          </Badge>
          <Badge kind="accent" isPill morph>
            {count}
          </Badge>
          <Button
            size="xs"
            kind="bordered"
            onClick={() => setStatusIndex((i) => (i + 1) % BADGE_STATUSES.length)}
          >
            Cycle status
          </Button>
          <Button size="xs" kind="bordered" onClick={() => setCount((c) => c + 15)}>
            Increment
          </Button>
        </Group>
      </VCard>
    </VGroup>
  );
};

export const ChipPage = () => {
  const [tags, setTags] = useState(["React 19", "Base UI", "Plain CSS", "Lato", "vlad.studio"]);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Chip
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Group gap="sm" wrap>
          {tags.map((tag) => (
            <Chip
              key={tag}
              text={tag}
              onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
            />
          ))}
          {tags.length === 0 && (
            <Text size="xs" kind="muted">
              All chips removed.
            </Text>
          )}
        </Group>
      </VCard>
    </VGroup>
  );
};

const SAMPLE_TS = `import { VCard, Group, Text, Button } from "vui";

export function Greeting({ name }: { name: string }) {
  return (
    <VCard kind="default" pad="lg" gap="md">
      <Text size="lg" isBold kind="accent">Hello, {name}!</Text>
      <Group gap="sm">
        <Button kind="primary">Continue</Button>
        <Button kind="secondary">Cancel</Button>
      </Group>
    </VCard>
  );
}`;

export const CodePage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Code
    </Text>

    <VCard kind="bordered" pad="lg" gap="md">
      <Code code={SAMPLE_TS} language="tsx" size="xs" />
    </VCard>
  </VGroup>
);

const DEMO_ICONS = [
  ["IconSun", IconSun],
  ["IconMoon", IconMoon],
  ["IconCheck", IconCheck],
  ["IconPlus", IconPlus],
  ["IconTrash", IconTrash],
  ["IconCopy", IconCopy],
  ["IconCalendar", IconCalendar],
  ["IconBell", IconBell],
  ["IconStar", IconStar],
  ["IconHeart", IconHeart],
  ["IconUser", IconUser],
  ["IconLock", IconLock],
  ["IconEye", IconEye],
  ["IconCode", IconCode],
  ["IconLink", IconLink],
  ["IconClock", IconClock],
  ["IconGlobe", IconGlobe],
  ["IconBookmark", IconBookmark],
  ["IconTag", IconTag],
  ["IconDownload", IconDownload],
  ["IconArrowRight", IconArrowRight],
  ["IconChevronDown", IconChevronDown],
  ["IconX", IconX],
  ["IconSparkle", IconSparkle],
  ["IconFilter", IconFilter],
  ["IconFolder", IconFolder],
  ["IconSliders", IconSliders],
] as const;

export const IconPage = () => {
  const [query, setQuery] = useState("");
  const filtered = DEMO_ICONS.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Icon
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Text isBold>Sizes & Kinds</Text>
        <Group gap="lg" align="center" wrap>
          <IconHeart size="xs" kind="muted" />
          <IconHeart size="sm" kind="muted" />
          <IconHeart size="md" kind="accent" />
          <IconHeart size="lg" kind="success" />
          <IconHeart size="xl" kind="danger" />
          <IconSparkle size="lg" kind="ai" />
          <IconGlobe size="lg" kind="info" />
        </Group>
      </VCard>

      <VGroup gap="md">
        <Input state={[query, setQuery]} placeholder="Filter icons..." w={16} />
        <div className="demo-icon-grid">
          {filtered.map(([name, Comp]) => (
            <VCard key={name} kind="bordered" pad="md" gap="xs" align="center">
              <Comp size="md" kind="accent" />
              <Text size="xs" kind="muted" isMono>
                {name.replace("Icon", "")}
              </Text>
            </VCard>
          ))}
        </div>
      </VGroup>
    </VGroup>
  );
};

export const LinePage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Line & VLine
    </Text>

    <VCard kind="bordered" pad="lg" gap="md">
      <Text>Above default Line</Text>
      <Line />
      <Text>Between default and accent Line</Text>
      <Line kind="accent" />
      <Text>Below accent Line</Text>
    </VCard>

    <VCard kind="bordered" pad="lg" gap="md">
      <Text isBold>Vertical VLine inside a Group</Text>
      <Group gap="md" align="stretch" h={3}>
        <Group align="center">
          <Text>Left section</Text>
        </Group>
        <VLine />
        <Group align="center">
          <Text>Middle section</Text>
        </Group>
        <VLine kind="accent" />
        <Group align="center">
          <Text kind="accent">Right section</Text>
        </Group>
      </Group>
    </VCard>
  </VGroup>
);

const SAMPLE_MD = `# VUI Markdown Renderer

Supports **bold**, *italic*, ==highlighted text==, \`inline code\`, and [links](https://vlad.studio).

> A clean, warm typographic rhythm powered by Lato.

| Component | Base UI | Plain CSS |
| :--- | :---: | :---: |
| Group & Card | Custom | Yes |
| Dialog & Popover | Yes | Yes |
| Select & Combobox | Yes | Yes |

\`\`\`ts
const theme = { font: "Lato", accent: "hsl(18, 82%, 55%)" };
\`\`\`
`;

export const MarkdownPage = () => {
  const [streamedLen, setStreamedLen] = useState<number | null>(null);
  const isStreaming = streamedLen !== null && streamedLen < SAMPLE_MD.length;

  useEffect(() => {
    if (!isStreaming) return;
    const id = setInterval(() => {
      setStreamedLen((len) => (len === null ? null : Math.min(SAMPLE_MD.length, len + 12)));
    }, 35);
    return () => clearInterval(id);
  }, [isStreaming]);

  return (
    <VGroup gap="xl">
      <Group justify="between" align="center">
        <Text size="xl" isBold kind="accent">
          Markdown
        </Text>
        <Button size="xs" kind="bordered" onClick={() => setStreamedLen(isStreaming ? null : 1)}>
          {isStreaming ? "Show all" : "Stream"}
        </Button>
      </Group>

      <VCard kind="bordered" pad="xl">
        <Markdown
          md={streamedLen === null ? SAMPLE_MD : SAMPLE_MD.slice(0, streamedLen)}
          isStreaming={isStreaming}
          copyable
        />
      </VCard>
    </VGroup>
  );
};

const NOTE_KINDS: NoteKind[] = ["info", "success", "warning", "danger", "muted"];

export const NotePage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Note
    </Text>

    <VGroup gap="md">
      {NOTE_KINDS.map((kind) => (
        <Note key={kind} kind={kind}>
          <Text isBold>{kind.toUpperCase()}:</Text> This is a {kind} note styled with
          vlad.studio&apos;s semantic tokens.
        </Note>
      ))}
    </VGroup>
  </VGroup>
);

export const ScrollAreaPage = () => {
  const [messages, setMessages] = useState(() =>
    Array.from({ length: 14 }, (_, i) => `Message #${i + 1}`),
  );
  const [items, setItems] = useState(() => Array.from({ length: 20 }, (_, i) => `Item #${i + 1}`));

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        ScrollArea
      </Text>

      <VCard kind="bordered" pad="none" h={12}>
        <ScrollArea>
          <VGroup gap="sm" pad="md">
            {Array.from({ length: 18 }, (_, i) => (
              <Card key={i} kind="secondary" pad="sm">
                <Text>Scrollable wallpaper item #{i + 1} — Vlad.studio archive</Text>
              </Card>
            ))}
          </VGroup>
        </ScrollArea>
      </VCard>

      <VGroup gap="md">
        <Group justify="between" align="center">
          <Text isBold>Stick to bottom</Text>
          <Button size="xs" onClick={() => setMessages((m) => [...m, `Message #${m.length + 1}`])}>
            Add message
          </Button>
        </Group>
        <VCard kind="bordered" pad="none" h={10}>
          <ScrollArea stickToBottom>
            <VGroup gap="sm" pad="md">
              {messages.map((msg, i) => (
                <Card key={i} kind="secondary" pad="sm">
                  <Text>{msg}</Text>
                </Card>
              ))}
            </VGroup>
          </ScrollArea>
        </VCard>
      </VGroup>

      <VGroup gap="md">
        <Group justify="between" align="center">
          <Text isBold>Stick to right</Text>
          <Button
            size="xs"
            onClick={() => setItems((list) => [...list, `Item #${list.length + 1}`])}
          >
            Add item
          </Button>
        </Group>
        <Card kind="bordered" pad="none" h={3}>
          <ScrollArea orientation="horizontal" stickToRight>
            <Group gap="sm" pad="md" isMax align="center">
              {items.map((item, i) => (
                <Card key={i} kind="secondary" pad="sm" noShrink>
                  <Text wrap="none">{item}</Text>
                </Card>
              ))}
            </Group>
          </ScrollArea>
        </Card>
      </VGroup>
    </VGroup>
  );
};

export const SpinnerPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Spinner
    </Text>

    <VCard kind="bordered" pad="lg">
      <Group gap="xl" align="center">
        <VGroup align="center" gap="xs">
          <Spinner size="xs" />
          <Text size="xs" kind="muted">
            xs
          </Text>
        </VGroup>
        <VGroup align="center" gap="xs">
          <Spinner size="sm" />
          <Text size="xs" kind="muted">
            sm
          </Text>
        </VGroup>
        <VGroup align="center" gap="xs">
          <Spinner size="md" />
          <Text size="xs" kind="muted">
            md
          </Text>
        </VGroup>
        <VGroup align="center" gap="xs">
          <Spinner size="lg" />
          <Text size="xs" kind="muted">
            lg
          </Text>
        </VGroup>
      </Group>
    </VCard>
  </VGroup>
);

type SiteRow = {
  id: number;
  name: string;
  stack: string;
  status: "live" | "beta" | "draft";
  visitors: number;
};

const TABLE_ROWS: SiteRow[] = [
  { id: 1, name: "vlad.studio", stack: "Bun + Hono + SQLite", status: "live", visitors: 42800 },
  { id: 2, name: "weer", stack: "React 19 + Vite", status: "live", visitors: 8120 },
  { id: 3, name: "vui", stack: "React 19 + Base UI", status: "beta", visitors: 640 },
  { id: 4, name: "sketchbook", stack: "Bun + React SSR", status: "draft", visitors: 120 },
];

export const TablePage = () => {
  const [selected, setSelected] = useState<Array<string | number>>([1]);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Table
      </Text>

      <Table
        rows={TABLE_ROWS}
        selectedRows={{ state: [selected, setSelected] }}
        columns={[
          { value: "name", label: "Site" },
          { value: "stack", label: "Stack" },
          {
            value: "status",
            label: "Status",
            renderCell: (val: SiteRow["status"]) => (
              <Badge kind={val === "live" ? "success" : val === "beta" ? "accent" : "muted"}>
                {val}
              </Badge>
            ),
          },
          {
            value: "visitors",
            label: "Monthly Visits",
            align: "end",
            renderCell: (val: number) => <Text isMono>{val.toLocaleString()}</Text>,
          },
        ]}
      />
      <Text size="xs" kind="muted">
        Selected row IDs: {selected.length ? selected.join(", ") : "none"}
      </Text>
    </VGroup>
  );
};

const TEXT_KINDS: TextKind[] = [
  "default",
  "muted",
  "accent",
  "primary",
  "info",
  "success",
  "warning",
  "danger",
  "ai",
];

const MORPH_LABELS = ["Ready to run", "Extracting 142 records", "Completed in 1.8s"] as const;

export const TextPage = () => {
  const [morphIndex, setMorphIndex] = useState(0);
  const [count, setCount] = useState(1280);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Text
      </Text>

      <VCard kind="bordered" pad="lg" gap="sm">
        <Text size="2xl" isBold>
          2xl — Truly amazing wallpapers
        </Text>
        <Text size="xl" isBold>
          xl — Section heading in Lato Bold
        </Text>
        <Text size="lg">lg — Lead paragraph or subheading</Text>
        <Text size="md">md — Emphasized body copy</Text>
        <Text size="sm">sm — Standard body text (15px / 22px line-height)</Text>
        <Text size="xs" kind="muted">
          xs — Metadata, captions, and secondary hints
        </Text>
        <Text size="sm" isMono>
          isMono — const palette = &quot;vlad.studio&quot;;
        </Text>
      </VCard>

      <VCard kind="bordered" pad="lg" gap="sm">
        <Text isBold>Semantic Kinds</Text>
        <Group gap="md" wrap>
          {TEXT_KINDS.map((kind) => (
            <Text key={kind} kind={kind} isBold>
              {kind}
            </Text>
          ))}
        </Group>
      </VCard>

      <VCard kind="bordered" pad="lg" gap="md">
        <Text isBold>Morph</Text>
        <Text size="xl" isBold morph>
          ${count.toLocaleString()}
        </Text>
        <Text morph>{MORPH_LABELS[morphIndex]}</Text>
        <Group gap="sm" wrap>
          <Button size="xs" kind="bordered" onClick={() => setCount((c) => c + 137)}>
            Increment number
          </Button>
          <Button
            size="xs"
            kind="bordered"
            onClick={() => setMorphIndex((i) => (i + 1) % MORPH_LABELS.length)}
          >
            Cycle status
          </Button>
        </Group>
      </VCard>
    </VGroup>
  );
};

export const TimelinePage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Timeline
    </Text>

    <VCard kind="bordered" pad="lg">
      <Timeline
        items={[
          {
            key: "1",
            kind: "success",
            icon: IconCheck,
            title: "Deployed vlad.studio with upgraded dependencies",
            meta: "Today, 10:54 AM",
            content: (
              <Text size="xs" kind="muted">
                Updated Hono to 4.13.23 and Sharp to 0.35.6 with zero audit vulnerabilities.
              </Text>
            ),
          },
          {
            key: "2",
            kind: "accent",
            icon: IconSparkle,
            title: "Created VUI standalone component library",
            meta: "Today, 11:18 AM",
            content: (
              <Text size="xs" kind="muted">
                Base UI React + plain CSS + Lato + vlad.studio warm color palette.
              </Text>
            ),
          },
          {
            key: "3",
            kind: "info",
            title: "Next: adopt VUI across vlad.studio and weer",
            meta: "Planned",
          },
        ]}
      />
    </VCard>
  </VGroup>
);

export const MeterPage = () => {
  const [cpuLoad, setCpuLoad] = useState(42);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Meter
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Meter
          label="Storage Used"
          value={64}
          showValue
          format={{ style: "unit", unit: "gigabyte" }}
        />
        <Meter label="CPU Load" value={cpuLoad} showValue kind="accent" />
        <Group gap="sm">
          <Button size="xs" kind="bordered" onClick={() => setCpuLoad((v) => Math.max(5, v - 17))}>
            -17%
          </Button>
          <Button
            size="xs"
            kind="bordered"
            onClick={() => setCpuLoad((v) => Math.min(100, v + 17))}
          >
            +17%
          </Button>
        </Group>
        <Meter label="Upload Quota" value={88} showValue kind="warning" />
        <Meter label="Error Budget Remaining" value={94} showValue kind="danger" />
        <Meter label="Build Health" value={99} showValue kind="success" />
      </VCard>
    </VGroup>
  );
};
