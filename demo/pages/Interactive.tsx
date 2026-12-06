import { useState } from "react";
import {
  Accordion,
  AlertDialog,
  AlertDialogTrigger,
  Badge,
  Button,
  ButtonGroup,
  Card,
  Carousel,
  Collapsible,
  CopyButton,
  Dialog,
  DialogTrigger,
  Group,
  IconBell,
  IconCheck,
  IconChevronDown,
  IconDownload,
  IconHeart,
  IconPlus,
  IconSparkle,
  IconStar,
  IconTrash,
  Line,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
  Movable,
  Popover,
  PopoverTrigger,
  Tabs,
  Text,
  Tooltip,
  TooltipTrigger,
  VCard,
  VGroup,
  createAlertDialogHandle,
  createDialogHandle,
  createMenuHandle,
  createPopoverHandle,
  createTooltipHandle,
  toast,
  type ButtonKind,
} from "../../src";

export const AccordionPage = () => {
  const [open, setOpen] = useState<string[]>(["q1"]);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Accordion
      </Text>

      <Accordion
        multiple
        state={[open, setOpen]}
        showLine
        items={[
          {
            value: "q1",
            label: "Does VUI work with both Hono SSR and Vite CSR?",
            content: (
              <Text kind="muted">
                Yes. Components are standard React 19 modules with plain CSS, so they render cleanly
                via react-dom/server on Hono or in a Vite SPA like weer.
              </Text>
            ),
          },
          {
            value: "q2",
            label: "Does VUI require Tailwind CSS?",
            content: (
              <Text kind="muted">
                No. All styles are plain CSS with CSS custom properties in vars.css and zero
                build-time utility dependencies.
              </Text>
            ),
          },
          {
            value: "q3",
            label: "How are colors and fonts themed?",
            content: (
              <Text kind="muted">
                Tokens live in src/styles/vars.css using vlad.studio&apos;s warm light &amp; dark
                palettes and self-hosted Lato WOFF2 fonts.
              </Text>
            ),
          },
        ]}
      />
    </VGroup>
  );
};

const BUTTON_KINDS: ButtonKind[] = [
  "default",
  "primary",
  "primary-danger",
  "bordered",
  "ghost",
  "link",
  "info",
  "success",
  "danger",
  "ai",
  "ai-primary",
  "ai-ghost",
];

const BUTTON_STATES = ["Save changes", "Saving…", "Saved"] as const;

export const ButtonPage = () => {
  const [view, setView] = useState("grid");
  const [filters, setFilters] = useState<string[]>(["4k", "free"]);
  const [morphIndex, setMorphIndex] = useState(0);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Button & ButtonGroup
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Text isBold>Kinds</Text>
        <Group gap="sm" wrap>
          {BUTTON_KINDS.map((kind) => (
            <Button key={kind} kind={kind}>
              {kind}
            </Button>
          ))}
        </Group>
        <Line />
        <Text isBold>Selected (isSelected)</Text>
        <Group gap="sm" align="center" wrap>
          <Button kind="default" isSelected>
            default
          </Button>
          <Button kind="bordered" isSelected>
            bordered
          </Button>
          <Button kind="ghost" isSelected>
            ghost
          </Button>
          <Button kind="ai-ghost" isSelected>
            ai-ghost
          </Button>
        </Group>
        <Line />
        <Text isBold>Sizes & Icons</Text>
        <Group gap="sm" align="center" wrap>
          <Button size="xs" kind="primary">
            xs
          </Button>
          <Button size="sm" kind="primary">
            <IconDownload size="xs" useCurrentColor />
            sm
          </Button>
          <Button size="md" kind="primary">
            <IconPlus size="sm" useCurrentColor />
            md
          </Button>
          <Button size="lg" kind="primary">
            lg
          </Button>
          <Button kind="default" disabled>
            Disabled
          </Button>
          <Button
            kind="primary"
            morph
            onClick={() => setMorphIndex((i) => (i + 1) % BUTTON_STATES.length)}
          >
            <IconDownload size="xs" useCurrentColor />
            {BUTTON_STATES[morphIndex]}
          </Button>
        </Group>
      </VCard>

      <VCard kind="bordered" pad="lg" gap="md">
        <Text isBold>ButtonGroup (Single & Multiple)</Text>
        <Group gap="lg" wrap align="center">
          <ButtonGroup
            state={[view, setView]}
            options={[
              { value: "grid", label: "Grid" },
              { value: "list", label: "List" },
              { value: "cards", label: "Cards" },
            ]}
          />
          <ButtonGroup
            multiple
            state={[filters, setFilters]}
            options={[
              { value: "4k", label: "4K+" },
              { value: "free", label: "Free" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </Group>
      </VCard>
    </VGroup>
  );
};

export const CarouselPage = () => {
  const [slide, setSlide] = useState(0);
  const slides = [
    {
      title: "Warm Light Palette",
      desc: "Inspired by vlad.studio's sand paper & burnt orange.",
      kind: "accent" as const,
    },
    {
      title: "Teal Primary Actions",
      desc: "Distinctive hsl(180, 50%, 40%) primary buttons.",
      kind: "success" as const,
    },
    {
      title: "Base UI Accessibility",
      desc: "Keyboard navigation, focus management, and ARIA built in.",
      kind: "info" as const,
    },
  ];

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Carousel
      </Text>

      <Carousel
        loop
        state={[slide, setSlide]}
        items={slides.map((s) => (
          <VCard
            key={s.title}
            kind={s.kind}
            pad="2xl"
            gap="sm"
            align="center"
            justify="center"
            className="demo-slide"
          >
            <IconSparkle size="lg" kind="accent" />
            <Text size="lg" isBold>
              {s.title}
            </Text>
            <Text kind="muted">{s.desc}</Text>
          </VCard>
        ))}
      />
      <Text size="xs" kind="muted" isCentered>
        Slide {slide + 1} of {slides.length}
      </Text>
    </VGroup>
  );
};

export const CollapsiblePage = () => {
  const [open, setOpen] = useState(true);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Collapsible
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Collapsible
          state={[open, setOpen]}
          trigger={
            <Group gap="xs" align="center">
              <IconChevronDown size="xs" />
              <Text isBold>{open ? "Hide technical details" : "Show technical details"}</Text>
            </Group>
          }
        >
          <VCard kind="secondary" pad="md" gap="xs">
            <Text size="sm">
              Bundle size stays lean because only plain CSS and Base UI primitives are loaded.
            </Text>
            <Text size="xs" kind="muted">
              Supports controlled state or uncontrolled defaultOpen.
            </Text>
          </VCard>
        </Collapsible>
      </VCard>
    </VGroup>
  );
};

export const CopyButtonPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      CopyButton
    </Text>

    <VCard kind="bordered" pad="lg" gap="md">
      <Group gap="md" align="center" wrap>
        <Card kind="secondary" pad={["sm", "md"]}>
          <Text isMono size="xs">
            bun add @base-ui/react
          </Text>
        </Card>
        <CopyButton data="bun add @base-ui/react" name="install command" showTooltip />
        <CopyButton data="https://vlad.studio" kind="primary">
          Copy URL
        </CopyButton>
      </Group>
    </VCard>
  </VGroup>
);

const editDialogHandle = createDialogHandle<{ title: string }>();
const confirmAlertHandle = createAlertDialogHandle<{ name: string }>();

export const DialogPage = () => {
  const [open, setOpen] = useState(false);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Dialog
      </Text>

      <VCard kind="bordered" pad="lg">
        <Group gap="md" wrap>
          <Dialog
            state={[open, setOpen]}
            trigger={<Button kind="primary">Open Dialog</Button>}
            header={
              <Text size="md" isBold>
                Publish New Wallpaper
              </Text>
            }
            footer={
              <Group gap="sm" justify="end">
                <Button kind="bordered" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  kind="primary"
                  onClick={() => {
                    setOpen(false);
                    toast("Wallpaper published!");
                  }}
                >
                  Publish
                </Button>
              </Group>
            }
          >
            <VGroup gap="sm">
              <Text>This will generate 5K, 4K, and mobile crops and notify subscribers.</Text>
              <Text size="xs" kind="muted">
                Press Escape or click outside to close.
              </Text>
            </VGroup>
          </Dialog>

          <DialogTrigger handle={editDialogHandle} payload={{ title: "Sunset Canyon" }}>
            <Button kind="bordered">Edit "Sunset Canyon" (Handle)</Button>
          </DialogTrigger>
          <DialogTrigger handle={editDialogHandle} payload={{ title: "Winter Pine" }}>
            <Button kind="bordered">Edit "Winter Pine" (Handle)</Button>
          </DialogTrigger>
          <Dialog
            handle={editDialogHandle}
            header={
              <Text size="md" isBold>
                Edit Wallpaper
              </Text>
            }
          >
            {({ payload }) => (
              <Text>
                Editing <strong>{payload?.title ?? "Untitled"}</strong> via a shared detached
                handle.
              </Text>
            )}
          </Dialog>
        </Group>
      </VCard>
    </VGroup>
  );
};

export const AlertDialogPage = () => {
  const [open, setOpen] = useState(false);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        AlertDialog
      </Text>

      <VCard kind="bordered" pad="lg">
        <Group gap="md" wrap>
          <AlertDialog
            state={[open, setOpen]}
            trigger={<Button kind="danger">Delete Project</Button>}
            header={
              <Text size="md" isBold>
                Delete Project?
              </Text>
            }
            footer={
              <Group gap="sm" justify="end">
                <Button kind="bordered" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  kind="primary-danger"
                  onClick={() => {
                    setOpen(false);
                    toast.error("Project deleted");
                  }}
                >
                  Delete
                </Button>
              </Group>
            }
          >
            <Text>
              This action cannot be undone. Outside clicks will not dismiss an AlertDialog.
            </Text>
          </AlertDialog>

          <AlertDialogTrigger handle={confirmAlertHandle} payload={{ name: "Archive" }}>
            <Button kind="bordered">Confirm "Archive" (Handle)</Button>
          </AlertDialogTrigger>
          <AlertDialog
            handle={confirmAlertHandle}
            header={
              <Text size="md" isBold>
                Confirm Action
              </Text>
            }
          >
            {({ payload }) => <Text>Proceed with "{payload?.name}"?</Text>}
          </AlertDialog>
        </Group>
      </VCard>
    </VGroup>
  );
};

const rowMenuHandle = createMenuHandle<{ row: string }>();

export const MenuPage = () => {
  const [themeChoice, setThemeChoice] = useState("warm");
  const [showGrid, setShowGrid] = useState(true);
  const [sortBy, setSortBy] = useState("newest");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Menu
      </Text>

      <VCard kind="bordered" pad="lg">
        <Group gap="md" wrap>
          <Menu
            trigger={
              <Button kind="default">
                Actions &amp; Toggles
                <IconChevronDown size="xs" />
              </Button>
            }
          >
            <MenuItem kbd="⌘D" onClick={() => toast("Downloaded 5K PNG")}>
              <IconDownload size="xs" /> Download 5K
            </MenuItem>
            <MenuItem kbd="⌘F" onClick={() => toast("Added to favorites")}>
              <IconHeart size="xs" kind="accent" /> Favorite
            </MenuItem>
            <MenuSeparator />
            <MenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
              Show Grid
            </MenuCheckboxItem>
            <MenuSeparator />
            <MenuRadioGroup value={sortBy} onValueChange={setSortBy}>
              <MenuRadioItem value="newest">Newest</MenuRadioItem>
              <MenuRadioItem value="popular">Most Popular</MenuRadioItem>
            </MenuRadioGroup>
            <MenuSeparator />
            <MenuLinkItem href="#tooltip">Jump to Tooltip</MenuLinkItem>
            <MenuItem onClick={() => toast.error("Deleted draft")}>
              <IconTrash size="xs" kind="danger" /> Delete
            </MenuItem>
          </Menu>

          <Menu
            filterable
            trigger={
              <Button kind="bordered">
                Filterable Palette: {themeChoice}
                <IconChevronDown size="xs" />
              </Button>
            }
          >
            {["warm", "ocean", "forest", "midnight", "sunset"].map((item) => (
              <MenuItem
                key={item}
                isSelected={themeChoice === item}
                onClick={() => setThemeChoice(item)}
              >
                {item}
              </MenuItem>
            ))}
          </Menu>

          <MenuTrigger handle={rowMenuHandle} payload={{ row: "Row A" }}>
            <Button kind="ghost">Row A Menu</Button>
          </MenuTrigger>
          <MenuTrigger handle={rowMenuHandle} payload={{ row: "Row B" }}>
            <Button kind="ghost">Row B Menu</Button>
          </MenuTrigger>
          <Menu handle={rowMenuHandle}>
            {({ payload }) => (
              <MenuItem onClick={() => toast(`Inspected ${payload?.row}`)}>
                Inspect {payload?.row}
              </MenuItem>
            )}
          </Menu>
        </Group>
      </VCard>
    </VGroup>
  );
};

export const MovablePage = () => {
  const [items, setItems] = useState([
    { id: "1", title: "1. Underwater", tag: "Featured" },
    { id: "2", title: "2. Headphones Girl", tag: "Popular" },
    { id: "3", title: "3. Quiet Evening", tag: "New" },
    { id: "4", title: "4. Paper Boats", tag: "Archive" },
  ]);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Movable
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Movable
          state={[items, setItems]}
          grip="left"
          itemContent={(item) => (
            <Group justify="between" align="center" isMax>
              <Text isBold>{item.title}</Text>
              <Badge kind="accent">{item.tag}</Badge>
            </Group>
          )}
        />
      </VCard>
    </VGroup>
  );
};

const sharedPopoverHandle = createPopoverHandle<{ label: string }>();

export const PopoverPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Popover
    </Text>

    <VCard kind="bordered" pad="lg">
      <Group gap="md" wrap>
        <Popover
          trigger={<Button kind="default">Click Popover</Button>}
          side="bottom"
          align="start"
        >
          <VGroup gap="xs" w={14}>
            <Text isBold>Wallpaper Metadata</Text>
            <Text size="xs" kind="muted">
              Resolution: 8000 × 5000 PNG · Created in Affinity Designer &amp; Blender.
            </Text>
          </VGroup>
        </Popover>

        <Popover trigger={<Button kind="bordered">Hover Popover</Button>} openOnHover side="right">
          <Group gap="sm" align="center">
            <IconBell size="sm" kind="accent" />
            <Text size="xs">Opens on hover with smooth transition.</Text>
          </Group>
        </Popover>

        <PopoverTrigger handle={sharedPopoverHandle} payload={{ label: "Trigger 1" }}>
          <Button kind="ghost">Shared Trigger 1</Button>
        </PopoverTrigger>
        <PopoverTrigger handle={sharedPopoverHandle} payload={{ label: "Trigger 2" }}>
          <Button kind="ghost">Shared Trigger 2</Button>
        </PopoverTrigger>
        <Popover handle={sharedPopoverHandle}>
          {({ payload }) => <Text size="xs">Opened from {payload?.label}</Text>}
        </Popover>
      </Group>
    </VCard>
  </VGroup>
);

export const TabsPage = () => {
  const [tab, setTab] = useState("overview");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Tabs
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Tabs
          state={[tab, setTab]}
          items={[
            { value: "overview", label: "Overview" },
            { value: "downloads", label: "Downloads" },
            { value: "comments", label: "Comments" },
            { value: "disabled", label: "Disabled", disabled: true },
          ]}
        />
        <VCard kind="secondary" pad="md">
          <Text>
            Active tab: <strong>{tab}</strong>
          </Text>
        </VCard>
      </VCard>
    </VGroup>
  );
};

export const ToastPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Toast
    </Text>

    <VCard kind="bordered" pad="lg">
      <Group gap="sm" wrap>
        <Button kind="primary" onClick={() => toast("Saved changes to vlad.studio!")}>
          <IconCheck size="xs" useCurrentColor /> Show Toast
        </Button>
        <Button kind="danger" onClick={() => toast.error("Could not connect to server.")}>
          Error Toast
        </Button>
        <Button
          kind="bordered"
          onClick={() =>
            toast("Your export is ready to download.", {
              title: "Export Complete",
              action: { label: "Open", onClick: () => toast("Opened export!") },
            })
          }
        >
          Title + Action Toast
        </Button>
        <Button
          kind="bordered"
          onClick={() => {
            const id = toast.loading("Generating 5K wallpaper...");
            setTimeout(() => {
              toast("Wallpaper ready!", { replaces: id });
            }, 1400);
          }}
        >
          Loading → Done Toast
        </Button>
      </Group>
    </VCard>
  </VGroup>
);

const sharedTooltipHandle = createTooltipHandle<string>();

export const TooltipPage = () => (
  <VGroup gap="xl">
    <Text size="xl" isBold kind="accent">
      Tooltip
    </Text>

    <VCard kind="bordered" pad="lg">
      <Group gap="md" wrap>
        <Tooltip content="Appears on top" side="top" showArrow>
          <Button kind="default">Top (with arrow)</Button>
        </Tooltip>
        <Tooltip content="Appears on right" side="right">
          <Button kind="default">Right</Button>
        </Tooltip>
        <Tooltip content="Appears on bottom" side="bottom">
          <Button kind="default">Bottom</Button>
        </Tooltip>
        <Tooltip content="Appears on left" side="left">
          <Button kind="default">Left</Button>
        </Tooltip>
        <Tooltip content="Starred by 1,240 users" delay={100}>
          <Button kind="bordered">
            <IconStar size="xs" kind="accent" /> Hover me
          </Button>
        </Tooltip>
        <TooltipTrigger handle={sharedTooltipHandle} payload="First item">
          <Button kind="ghost">Shared Tip 1</Button>
        </TooltipTrigger>
        <TooltipTrigger handle={sharedTooltipHandle} payload="Second item">
          <Button kind="ghost">Shared Tip 2</Button>
        </TooltipTrigger>
        <Tooltip
          handle={sharedTooltipHandle}
          useViewport
          content={({ payload }) => `Tooltip for ${payload}`}
        />
      </Group>
    </VCard>
  </VGroup>
);
