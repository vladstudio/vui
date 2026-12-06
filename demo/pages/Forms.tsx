import { useState } from "react";
import {
  Badge,
  Button,
  Calendar,
  Checkbox,
  CheckboxGroup,
  Combobox,
  DatePicker,
  Form,
  Group,
  Input,
  Line,
  Note,
  NumberField,
  Password,
  RadioGroup,
  Select,
  Switch,
  Text,
  Textarea,
  VCard,
  VGroup,
  toast,
  type DateISO,
} from "../../src";

export const CalendarPage = () => {
  const [date, setDate] = useState<DateISO>("2026-12-06");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Calendar
      </Text>

      <Group gap="lg" align="start" wrap>
        <VCard kind="bordered" pad="md">
          <Calendar selectedDate={date} onSelectDate={setDate} />
        </VCard>
        <VCard kind="secondary" pad="md" gap="xs">
          <Text size="xs" kind="muted">
            Selected ISO date
          </Text>
          <Text isMono isBold>
            {date}
          </Text>
        </VCard>
      </Group>
    </VGroup>
  );
};

export const CheckboxPage = () => {
  const [single, setSingle] = useState(true);
  const [indet, setIndet] = useState(false);
  const [selected, setSelected] = useState<string[]>(["desktop", "mobile"]);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Checkbox & CheckboxGroup
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Text isBold>Single Checkbox</Text>
        <Group gap="lg" wrap>
          <Checkbox id="cb-news" state={[single, setSingle]}>
            Subscribe to newsletter
          </Checkbox>
          <Checkbox id="cb-indet" state={[indet, setIndet]} indeterminate={!indet}>
            Indeterminate state
          </Checkbox>
          <Checkbox id="cb-dis" defaultChecked disabled>
            Disabled checked
          </Checkbox>
        </Group>
      </VCard>

      <VCard kind="bordered" pad="lg" gap="md">
        <CheckboxGroup
          label="Wallpaper formats"
          hint="Choose which device sizes to generate."
          state={[selected, setSelected]}
          showSelectButton
          showOnlyButton
          highlightSelected
          options={[
            {
              value: "desktop",
              label: (
                <VGroup gap="none">
                  <Text>Desktop (5K / 4K)</Text>
                  <Text size="xs" kind="muted">
                    16:9 and 16:10 widescreen monitors
                  </Text>
                </VGroup>
              ),
            },
            {
              value: "mobile",
              label: (
                <VGroup gap="none">
                  <Text>Mobile (iOS / Android)</Text>
                  <Text size="xs" kind="muted">
                    Portrait 9:19.5 screens
                  </Text>
                </VGroup>
              ),
            },
            {
              value: "dual",
              label: (
                <VGroup gap="none">
                  <Text>Dual Monitor</Text>
                  <Text size="xs" kind="muted">
                    5120×1920 panoramic crops
                  </Text>
                </VGroup>
              ),
            },
            {
              value: "triple",
              label: (
                <VGroup gap="none">
                  <Text>Triple Monitor</Text>
                  <Text size="xs" kind="muted">
                    8000×2000 ultra-wide crops
                  </Text>
                </VGroup>
              ),
            },
          ]}
        />
        <Text size="xs" kind="muted">
          Selected: {selected.join(", ") || "none"}
        </Text>
      </VCard>
    </VGroup>
  );
};

const INITIAL_TOPICS = [
  "Wallpapers",
  "Illustrations",
  "Puzzles",
  "Icons",
  "Typography",
  "Photography",
];

const GROUPED_ASSETS = [
  { label: "Raster", items: ["5K Wallpaper", "4K Crop", "Mobile Crop"] },
  { label: "Vector", items: ["SVG Icons", "Logo Pack", "UI Kit"] },
];

export const ComboboxPage = () => {
  const [single, setSingle] = useState("Wallpapers");
  const [grouped, setGrouped] = useState("5K Wallpaper");
  const [multi, setMulti] = useState<string[]>(["Wallpapers", "Icons"]);
  const [items, setItems] = useState(INITIAL_TOPICS);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Combobox
      </Text>

      <VCard kind="bordered" pad="lg" gap="lg">
        <Group gap="lg" wrap align="start">
          <Combobox
            label="Single Combobox (with onCreate & isClearable)"
            hint="Type a new category to create it on the fly."
            items={items}
            state={[single, setSingle]}
            isClearable
            onCreate={(q) => {
              setItems((prev) => [...prev, q]);
              setSingle(q);
            }}
            placeholder="Search or create..."
            w={18}
          />
          <Combobox
            label="Grouped Combobox"
            hint="Option groups with BaseCombobox.Group"
            items={GROUPED_ASSETS}
            state={[grouped, setGrouped]}
            isClearable
            placeholder="Pick asset..."
            w={18}
          />
        </Group>
        <Line />
        <Combobox
          multiple
          label="Multi Combobox"
          items={items}
          state={[multi, setMulti]}
          placeholder="Pick categories..."
          w={20}
        />
      </VCard>
    </VGroup>
  );
};

export const DatePickerPage = () => {
  const [date, setDate] = useState<DateISO | null>("2026-12-06");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        DatePicker
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <DatePicker
          label="Publish date"
          hint="Click the input or calendar icon to pick a date."
          state={[date, setDate]}
          w={14}
        />
        <Text size="xs" kind="muted">
          Value: {date ?? "null"}
        </Text>
      </VCard>
    </VGroup>
  );
};

export const InputPage = () => {
  const [name, setName] = useState("Vlad Gerasimov");
  const [search, setSearch] = useState("");
  const [sub, setSub] = useState("");
  const [ro, setRo] = useState("Read-only value");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Input
      </Text>

      <VCard kind="bordered" pad="lg" gap="lg">
        <Group gap="md" wrap align="start">
          <Input label="Default" hint="Standard elevated input" state={[name, setName]} w={16} />
          <Input
            kind="bordered"
            label="Bordered"
            placeholder="you@vlad.studio"
            state={[search, setSearch]}
            w={16}
          />
          <Input
            kind="secondary"
            label="Secondary"
            placeholder="Subtle fill..."
            state={[sub, setSub]}
            w={16}
          />
          <Input kind="default" label="Disabled" state={[ro, setRo]} disabled w={16} />
        </Group>
      </VCard>
    </VGroup>
  );
};

export const NumberFieldPage = () => {
  const [price, setPrice] = useState<number | null>(29);
  const [qty, setQty] = useState<number | null>(3);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        NumberField
      </Text>

      <VCard kind="bordered" pad="lg" gap="lg">
        <Group gap="lg" wrap align="start">
          <NumberField
            label="License Price (USD)"
            hint="Currency formatted; Alt for $1, Shift for $25"
            state={[price, setPrice]}
            min={15}
            max={250}
            step={5}
            smallStep={1}
            largeStep={25}
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          />
          <NumberField kind="bordered" label="Quantity" state={[qty, setQty]} min={1} max={20} />
        </Group>
      </VCard>
    </VGroup>
  );
};

export const FormPage = () => {
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Form &amp; Field Validation
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Form
          onFormSubmit={(values) => {
            setSubmitted(JSON.stringify(values));
            toast("Form submitted!");
          }}
        >
          <VGroup gap="md" w={20}>
            <Input
              label="Email"
              name="email"
              placeholder="ada@example.com"
              state={[email, setEmail]}
              validate={(val) =>
                !String(val).includes("@") ? "Enter a valid email address" : null
              }
            />
            <Textarea
              label="Bio"
              name="bio"
              placeholder="At least 10 characters..."
              state={[bio, setBio]}
              validate={(val) =>
                String(val).trim().length < 10 ? "Bio must be at least 10 characters" : null
              }
            />
            <Group justify="end">
              <Button type="submit" kind="primary">
                Submit
              </Button>
            </Group>
          </VGroup>
        </Form>
        {submitted && (
          <Note kind="success">
            <Text size="xs">Submitted: {submitted}</Text>
          </Note>
        )}
      </VCard>
    </VGroup>
  );
};

export const PasswordPage = () => {
  const [pw, setPw] = useState("super-secret-art");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Password
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Password
          label="Account Password"
          hint="Click the eye icon to reveal."
          state={[pw, setPw]}
          w={16}
        />
      </VCard>
    </VGroup>
  );
};

export const RadioGroupPage = () => {
  const [plan, setPlan] = useState("lifetime");
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        RadioGroup
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <RadioGroup
          label="Membership tier"
          state={[plan, setPlan]}
          highlightSelected
          options={[
            {
              value: "free",
              label: (
                <VGroup gap="none">
                  <Text isBold>Free</Text>
                  <Text size="xs" kind="muted">
                    Standard resolution wallpapers
                  </Text>
                </VGroup>
              ),
            },
            {
              value: "yearly",
              label: (
                <VGroup gap="none">
                  <Text isBold>Yearly</Text>
                  <Text size="xs" kind="muted">
                    All 5K wallpapers + dual/triple monitor crops
                  </Text>
                </VGroup>
              ),
            },
            {
              value: "lifetime",
              label: (
                <VGroup gap="none">
                  <Text isBold>Lifetime</Text>
                  <Text size="xs" kind="muted">
                    Pay once, download everything forever
                  </Text>
                </VGroup>
              ),
            },
          ]}
        />
        <Group gap="xs" align="center">
          <Text size="xs" kind="muted">
            Selected:
          </Text>
          <Badge kind="accent">{plan}</Badge>
        </Group>
      </VCard>
    </VGroup>
  );
};

export const SelectPage = () => {
  const [res, setRes] = useState<string | null>("5k");
  const [multi, setMulti] = useState<string[]>(["en", "ru"]);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Select
      </Text>

      <VCard kind="bordered" pad="lg" gap="lg">
        <Group gap="lg" wrap align="start">
          <Select
            label="Resolution (filterable)"
            filterable
            state={[res, setRes]}
            options={[
              { value: "1080p", label: "1920 × 1080 (Full HD)" },
              { value: "1440p", label: "2560 × 1440 (QHD)" },
              { value: "4k", label: "3840 × 2160 (4K UHD)" },
              { value: "5k", label: "5120 × 2880 (5K Retina)" },
              { value: "8k", label: "8000 × 5000 (Master PNG)" },
            ]}
            w={16}
          />
          <Select
            multiple
            label="Languages (grouped)"
            state={[multi, setMulti]}
            options={[
              {
                label: "European",
                options: [
                  { value: "en", label: "English" },
                  { value: "ru", label: "Russian" },
                  { value: "de", label: "German" },
                ],
              },
              {
                label: "Asian",
                options: [
                  { value: "ja", label: "Japanese" },
                  { value: "ko", label: "Korean" },
                ],
              },
            ]}
            w={16}
          />
        </Group>
      </VCard>
    </VGroup>
  );
};

export const SwitchPage = () => {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Switch
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Switch id="sw-hd" state={[a, setA]}>
          High-resolution previews
        </Switch>
        <Switch id="sw-snow" state={[b, setB]}>
          Enable seasonal snow effect
        </Switch>
        <Switch id="sw-locked" defaultChecked disabled>
          Locked setting (disabled)
        </Switch>
      </VCard>
    </VGroup>
  );
};

export const TextareaPage = () => {
  const [bio, setBio] = useState(
    "Digital artist & illustrator creating colorful wallpapers since 1998.",
  );
  return (
    <VGroup gap="xl">
      <Text size="xl" isBold kind="accent">
        Textarea
      </Text>

      <VCard kind="bordered" pad="lg" gap="md">
        <Textarea
          label="Artwork description"
          hint="Supports plain text or Markdown."
          state={[bio, setBio]}
          rows={4}
          w={24}
        />
      </VCard>
    </VGroup>
  );
};
