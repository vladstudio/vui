import { useEffect, useState, type ComponentType } from "react";
import agentsMd from "../AGENTS.md?raw";
import {
  Badge,
  Button,
  Group,
  IconMoon,
  IconPalette2,
  IconSun,
  Input,
  Line,
  Markdown,
  ScrollArea,
  Text,
  VCard,
  VGroup,
} from "../src";
import { CardPage, ColorsPage, GroupPage, ResponsivePage, SplitPage } from "./pages/Foundations";
import {
  BadgePage,
  ChipPage,
  CodePage,
  IconPage,
  LinePage,
  MarkdownPage,
  MeterPage,
  NotePage,
  ScrollAreaPage,
  SpinnerPage,
  TablePage,
  TextPage,
  TimelinePage,
} from "./pages/Display";
import {
  CalendarPage,
  CheckboxPage,
  ComboboxPage,
  DatePickerPage,
  FormPage,
  InputPage,
  NumberFieldPage,
  PasswordPage,
  RadioGroupPage,
  SelectPage,
  SwitchPage,
  TextareaPage,
} from "./pages/Forms";
import {
  AccordionPage,
  AlertDialogPage,
  ButtonPage,
  CarouselPage,
  CollapsiblePage,
  CopyButtonPage,
  DialogPage,
  MenuPage,
  MovablePage,
  PopoverPage,
  TabsPage,
  ToastPage,
  TooltipPage,
} from "./pages/Interactive";

const AgentsPage = () => (
  <VCard pad="xl">
    <Markdown md={agentsMd} copyable />
  </VCard>
);

interface NavItem {
  id: string;
  label: string;
  component: ComponentType;
}

const SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Foundations",
    items: [
      { id: "agents", label: "AGENTS.md", component: AgentsPage },
      { id: "colors", label: "Colors", component: ColorsPage },
      { id: "group", label: "Group", component: GroupPage },
      { id: "card", label: "Card", component: CardPage },
      { id: "split", label: "SplitGroup", component: SplitPage },
      { id: "responsive", label: "Responsive", component: ResponsivePage },
    ],
  },
  {
    title: "Display & Data",
    items: [
      { id: "badge", label: "Badge", component: BadgePage },
      { id: "chip", label: "Chip", component: ChipPage },
      { id: "code", label: "Code", component: CodePage },
      { id: "icon", label: "Icon", component: IconPage },
      { id: "line", label: "Line & VLine", component: LinePage },
      { id: "markdown", label: "Markdown", component: MarkdownPage },
      { id: "meter", label: "Meter", component: MeterPage },
      { id: "note", label: "Note", component: NotePage },
      { id: "scrollarea", label: "ScrollArea", component: ScrollAreaPage },
      { id: "spinner", label: "Spinner", component: SpinnerPage },
      { id: "table", label: "Table", component: TablePage },
      { id: "text", label: "Text", component: TextPage },
      { id: "timeline", label: "Timeline", component: TimelinePage },
    ],
  },
  {
    title: "Form Controls",
    items: [
      { id: "checkbox", label: "Checkbox + Group", component: CheckboxPage },
      { id: "combobox", label: "Combobox", component: ComboboxPage },
      { id: "datepicker", label: "DatePicker", component: DatePickerPage },
      { id: "calendar", label: "Calendar", component: CalendarPage },
      { id: "form", label: "Form", component: FormPage },
      { id: "input", label: "Input", component: InputPage },
      { id: "numberfield", label: "NumberField", component: NumberFieldPage },
      { id: "password", label: "Password", component: PasswordPage },
      { id: "radiogroup", label: "RadioGroup", component: RadioGroupPage },
      { id: "select", label: "Select", component: SelectPage },
      { id: "switch", label: "Switch", component: SwitchPage },
      { id: "textarea", label: "Textarea", component: TextareaPage },
    ],
  },
  {
    title: "Actions & Overlays",
    items: [
      { id: "button", label: "Button + Group", component: ButtonPage },
      { id: "copybutton", label: "CopyButton", component: CopyButtonPage },
      { id: "accordion", label: "Accordion", component: AccordionPage },
      { id: "collapsible", label: "Collapsible", component: CollapsiblePage },
      { id: "carousel", label: "Carousel", component: CarouselPage },
      { id: "alertdialog", label: "AlertDialog", component: AlertDialogPage },
      { id: "dialog", label: "Dialog", component: DialogPage },
      { id: "menu", label: "Menu", component: MenuPage },
      { id: "movable", label: "Movable", component: MovablePage },
      { id: "popover", label: "Popover", component: PopoverPage },
      { id: "tabs", label: "Tabs", component: TabsPage },
      { id: "toast", label: "Toast", component: ToastPage },
      { id: "tooltip", label: "Tooltip", component: TooltipPage },
    ],
  },
];

const ALL_ITEMS = SECTIONS.flatMap((s) => s.items);

const getInitialId = () => {
  const hash = window.location.hash.replace(/^#/, "");
  return ALL_ITEMS.some((i) => i.id === hash) ? hash : "colors";
};

export const App = () => {
  const [activeId, setActiveId] = useState(getInitialId);
  const [filter, setFilter] = useState("");
  const [isDark, setIsDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [isWatercolor, setIsWatercolor] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setIsDark(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.classList.toggle("bg-watercolor", isWatercolor);
  }, [isWatercolor]);

  useEffect(() => {
    const onHash = () => setActiveId(getInitialId());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const select = (id: string) => {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  const ActivePage = (ALL_ITEMS.find((i) => i.id === activeId) ?? ALL_ITEMS[0]).component;
  const q = filter.trim().toLowerCase();

  return (
    <Group className="demo-shell" align="stretch">
      <VGroup className="demo-sidebar" pad="md" gap="md">
        <Group justify="between" align="center">
          <Group gap="sm" align="center">
            <Text size="lg" isBold kind="accent">
              vui
            </Text>
            <Badge kind="muted">0.1</Badge>
          </Group>
          <Group gap="xs" align="center">
            <Button
              kind="ghost"
              size="xs"
              isSelected={isWatercolor}
              ariaLabel="Toggle watercolor background"
              onClick={() => setIsWatercolor((w) => !w)}
            >
              <IconPalette2 size="sm" kind={isWatercolor ? "accent" : "muted"} />
            </Button>
            <Button
              kind="ghost"
              size="xs"
              ariaLabel="Toggle theme"
              onClick={() => setIsDark((d) => !d)}
            >
              {isDark ? <IconSun size="sm" kind="accent" /> : <IconMoon size="sm" kind="muted" />}
            </Button>
          </Group>
        </Group>

        <Input
          kind="secondary"
          size="xs"
          isMax={false}
          state={[filter, setFilter]}
          placeholder="Filter components..."
        />

        <Line />

        <ScrollArea isMax>
          <VGroup gap="md" pad={["xs", "none"]}>
            {SECTIONS.map((section) => {
              const items = q
                ? section.items.filter((i) => i.label.toLowerCase().includes(q) || i.id.includes(q))
                : section.items;
              if (items.length === 0) return null;
              return (
                <VGroup key={section.title} gap="xs">
                  <Group pad={["none", "sm"]}>
                    <Text size="xs" isBold kind="muted">
                      {section.title}
                    </Text>
                  </Group>
                  {items.map((item) => {
                    const active = item.id === activeId;
                    return (
                      <Button
                        key={item.id}
                        kind="ghost"
                        isSelected={active}
                        size="xs"
                        justify="start"
                        onClick={() => select(item.id)}
                      >
                        {item.label}
                      </Button>
                    );
                  })}
                </VGroup>
              );
            })}
          </VGroup>
        </ScrollArea>
      </VGroup>

      <main className="demo-content">
        <VGroup max_w={48} gap="lg">
          <ActivePage />
        </VGroup>
      </main>
    </Group>
  );
};
