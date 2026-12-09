import { createRef, Fragment, type RefObject, useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import {
  Combobox,
  ComboboxChip,
  ComboboxChipList,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
} from '../../../src/ui/combobox';
import { effectiveOpacity } from '../effective-opacity';

const FRUITS = ['Apple', 'Apricot', 'Banana', 'Cherry'] as const;

// No background, as an item has while it is not highlighted.
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

interface FruitsProps {
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string | null) => void;
  readonly showTrigger?: boolean;
  readonly showClear?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
}

// A combobox of fruits with its field and its popup.
function Fruits({
  defaultValue,
  onValueChange,
  showTrigger,
  showClear,
  disabled,
  className,
}: FruitsProps) {
  return (
    <Combobox
      items={FRUITS}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <ComboboxInput
        placeholder='Fruit'
        showTrigger={showTrigger}
        showClear={showClear}
        className={className}
      />
      <ComboboxContent>
        <ComboboxEmpty>No such fruit</ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

interface Entry {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface EntryGroup {
  readonly label: string;
  readonly items: readonly Entry[];
}

const GROUPS: readonly EntryGroup[] = [
  {
    label: 'Fruits',
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'cherry', label: 'Cherry' },
    ],
  },
  {
    label: 'Vegetables',
    items: [
      { value: 'carrot', label: 'Carrot' },
      { value: 'leek', label: 'Leek', disabled: true },
    ],
  },
];

// A combobox of groups, with a line between them and a disabled item.
function Groups() {
  return (
    <Combobox items={GROUPS}>
      <ComboboxInput placeholder='Fruit' />
      <ComboboxContent>
        <ComboboxList>
          {(group: EntryGroup, index: number) => (
            <Fragment key={group.label}>
              {index > 0 && <ComboboxSeparator />}
              <ComboboxGroup items={group.items}>
                <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>
                <ComboboxCollection>
                  {(entry: Entry) => (
                    <ComboboxItem key={entry.value} value={entry} disabled={entry.disabled}>
                      {entry.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            </Fragment>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

interface FavoritesProps {
  readonly defaultValue: readonly string[];
  readonly onValueChange?: (value: readonly string[]) => void;
  // A ref of the caller's to the box of the chips.
  readonly chipsRef?: RefObject<HTMLDivElement | null>;
  // An element of the caller's for the popup to stand against.
  readonly anchor?: RefObject<HTMLDivElement | null>;
}

// A combobox that picks several fruits, shown as chips.
function Favorites({ defaultValue, onValueChange, chipsRef, anchor }: FavoritesProps) {
  return (
    <Combobox
      items={FRUITS}
      multiple
      defaultValue={[...defaultValue]}
      onValueChange={(value) => {
        onValueChange?.(value);
      }}
    >
      <ComboboxChips ref={chipsRef} className='w-64'>
        <ComboboxValue>
          {(values: readonly string[]) => (
            <>
              {values.map((value) => (
                <ComboboxChip
                  key={value}
                  showRemove={value !== 'Cherry'}
                  removeLabel={`Remove ${value}`}
                >
                  {value}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder='Add a fruit' />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
      <div ref={anchor} data-testid='anchor' className='mt-4 h-4 w-80' />
    </Combobox>
  );
}

interface PickedProps {
  readonly values: readonly string[];
  readonly limit: number | undefined;
  readonly moreLabel?: (count: number) => string;
}

// A combobox that picks several fruits, its chips in a ComboboxChipList.
function Picked({ values, limit, moreLabel }: PickedProps) {
  return (
    <Combobox items={FRUITS} multiple defaultValue={[...values]}>
      <ComboboxChips className='w-64'>
        <ComboboxChipList limit={limit} moreLabel={moreLabel}>
          {(value) => <ComboboxChip removeLabel={`Remove ${value}`}>{value}</ComboboxChip>}
        </ComboboxChipList>
        <ComboboxChipsInput placeholder='Add a fruit' />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>No such fruit</ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

// A combobox of picked fruits whose popup, while no fruit matches, has a
// button that closes it, so the popup leaves the page with the focus in it.
function ClosingPopup() {
  const [open, setOpen] = useState(false);
  return (
    <Combobox
      items={FRUITS}
      multiple
      defaultValue={['Apple', 'Banana', 'Cherry']}
      open={open}
      onOpenChange={setOpen}
    >
      <ComboboxChips className='w-64'>
        <ComboboxChipList limit={1}>
          {(value) => <ComboboxChip>{value}</ComboboxChip>}
        </ComboboxChipList>
        <ComboboxChipsInput placeholder='Add a fruit' />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>
          <Button
            onClick={() => {
              setOpen(false);
            }}
          >
            Close
          </Button>
        </ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

// A combobox of picked fruits whose popup, while no fruit matches, has a
// button that removes itself and leaves the popup open, so a focused element
// leaves the open popup.
function VanishingButton() {
  const [hidden, setHidden] = useState(false);
  return (
    <Combobox items={FRUITS} multiple defaultValue={['Apple', 'Banana', 'Cherry']}>
      <ComboboxChips className='w-64'>
        <ComboboxChipList limit={1}>
          {(value) => <ComboboxChip>{value}</ComboboxChip>}
        </ComboboxChipList>
        <ComboboxChipsInput placeholder='Add a fruit' />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>
          {hidden ? (
            'Hidden'
          ) : (
            <Button
              onClick={() => {
                setHidden(true);
              }}
            >
              Hide
            </Button>
          )}
        </ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

// The texts of the chips in the page.
function chipTexts(): string[] {
  return [...document.querySelectorAll('[data-slot="combobox-chip"]')].map(
    (chip) => chip.textContent,
  );
}

function inputValue(element: Element): string {
  if (!(element instanceof HTMLInputElement)) {
    throw new Error('not an input');
  }
  return element.value;
}

// The first element of a part, by its data-slot, also in the popup's portal,
// which is outside the rendered container.
function slot(name: string): HTMLElement {
  const element = document.querySelector(`[data-slot="${name}"]`);
  if (!(element instanceof HTMLElement)) {
    throw new Error(`no ${name}`);
  }
  return element;
}

describe('combobox', () => {
  describe('Combobox()', () => {
    it('opens its popup of items when its field is clicked', async () => {
      const screen = await render(<Fruits />);
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      await screen.getByPlaceholder('Fruit').click();
      await expect.element(screen.getByRole('listbox')).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'Banana' })).toBeVisible();
    });

    it('picks an item that is clicked, and shows it in its field', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await render(<Fruits onValueChange={onValueChange} />);
      await screen.getByPlaceholder('Fruit').click();
      await screen.getByRole('option', { name: 'Cherry' }).click();
      expect(onValueChange.mock.lastCall?.[0]).toBe('Cherry');
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      expect(inputValue(screen.getByPlaceholder('Fruit').element())).toBe('Cherry');
    });

    describe('disabled', () => {
      it('disables its input and buttons', async () => {
        const screen = await render(<Fruits defaultValue='Cherry' showClear disabled />);
        await expect.element(screen.getByPlaceholder('Fruit')).toBeDisabled();
        await expect.element(screen.getByRole('button', { name: 'Open popup' })).toBeDisabled();
        await expect
          .element(screen.getByRole('button', { name: 'Clear selection' }))
          .toBeDisabled();
      });

      it('dims its input and its buttons once', async () => {
        const screen = await render(<Fruits defaultValue='Cherry' showClear disabled />);
        const input = screen.getByPlaceholder('Fruit').element();
        const trigger = screen.getByRole('button', { name: 'Open popup' }).element();
        const clear = screen.getByRole('button', { name: 'Clear selection' }).element();
        await expect.poll(() => effectiveOpacity(input)).toBe(0.5);
        await expect.poll(() => effectiveOpacity(trigger)).toBe(0.5);
        await expect.poll(() => effectiveOpacity(clear)).toBe(0.5);
      });

      interface Example {
        readonly description: string;
        readonly input: (screen: Awaited<ReturnType<typeof render>>) => Element;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'on its box', input: () => slot('input-group') },
        {
          description: 'on its input',
          input: (screen) => screen.getByPlaceholder('Fruit').element(),
        },
        {
          description: 'on its trigger',
          input: (screen) => screen.getByRole('button', { name: 'Open popup' }).element(),
        },
      ];
      for (const { description, input } of EXAMPLES) {
        it(`opens no popup on a press ${description}`, async () => {
          const screen = await render(<Fruits disabled />);
          await userEvent.click(input(screen), { force: true });
          await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
          expect(document.querySelector('[data-slot="combobox-content"]')).toBeNull();
        });
      }
    });

    // Base UI's own filtering also shows every item when the popup opens on a
    // picked item, though its docs don't say so. So each test also deletes the
    // last letter and types it back, after which only the filter that Base UI
    // documents, which the combobox gives it, shows every item again.
    describe('while the typed text is the picked item', () => {
      // The names of the options shown, in their order.
      function optionNames(): readonly string[] {
        return [...document.querySelectorAll('[role="option"]')].map(
          (option) => option.textContent,
        );
      }

      it('shows every item, for its defaultValue', async () => {
        const screen = await render(<Fruits defaultValue='Cherry' />);
        await screen.getByPlaceholder('Fruit').click();
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
        await userEvent.keyboard('{Backspace}');
        await expect.poll(() => optionNames()).toStrictEqual(['Cherry']);
        await userEvent.keyboard('y');
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
      });

      it('shows every item, for a value picked in it', async () => {
        const screen = await render(<Fruits />);
        await userEvent.fill(screen.getByPlaceholder('Fruit'), 'ba');
        await screen.getByRole('option', { name: 'Banana' }).click();
        await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
        await screen.getByPlaceholder('Fruit').click();
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
        await userEvent.keyboard('{Backspace}');
        await expect.poll(() => optionNames()).toStrictEqual(['Banana']);
        await userEvent.keyboard('a');
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
      });

      it('shows every item, for a value that the caller keeps', async () => {
        function Kept() {
          const [value, setValue] = useState<string | null>('Apricot');
          return (
            <Combobox items={FRUITS} value={value} onValueChange={setValue}>
              <ComboboxInput placeholder='Fruit' />
              <ComboboxContent>
                <ComboboxList>
                  {(fruit: string) => (
                    <ComboboxItem key={fruit} value={fruit}>
                      {fruit}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          );
        }
        const screen = await render(<Kept />);
        await screen.getByPlaceholder('Fruit').click();
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
        await userEvent.keyboard('{Backspace}');
        await expect.poll(() => optionNames()).toStrictEqual(['Apricot']);
        await userEvent.keyboard('t');
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
        // The caller's next value counts, not only its first.
        await screen.getByRole('option', { name: 'Banana' }).click();
        await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
        await screen.getByPlaceholder('Fruit').click();
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
        await userEvent.keyboard('{Backspace}');
        await expect.poll(() => optionNames()).toStrictEqual(['Banana']);
        await userEvent.keyboard('a');
        await expect.poll(() => optionNames()).toStrictEqual([...FRUITS]);
      });
    });

    it('matches items by its filter, when it has one', async () => {
      const screen = await render(
        <Combobox
          items={FRUITS}
          filter={(fruit: string, query: string) =>
            fruit.toLowerCase().startsWith(query.toLowerCase())
          }
        >
          <ComboboxInput placeholder='Fruit' />
          <ComboboxContent>
            <ComboboxList>
              {(fruit: string) => (
                <ComboboxItem key={fruit} value={fruit}>
                  {fruit}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      await userEvent.fill(screen.getByPlaceholder('Fruit'), 'a');
      await expect.element(screen.getByRole('option', { name: 'Apricot' })).toBeVisible();
      // Banana holds an a, but doesn't start with one.
      await expect.element(screen.getByRole('option', { name: 'Banana' })).not.toBeInTheDocument();
    });

    it('starts with the item of its defaultValue', async () => {
      const screen = await render(<Fruits defaultValue='Banana' />);
      expect(inputValue(screen.getByPlaceholder('Fruit').element())).toBe('Banana');
    });
  });

  describe('ComboboxValue()', () => {
    it('shows the picked value, or its placeholder while none is', async () => {
      const screen = await render(
        <Combobox items={FRUITS}>
          <ComboboxTrigger aria-label='Favorite' render={<Button variant='outline' />}>
            <ComboboxValue placeholder='No favorite' />
          </ComboboxTrigger>
          <ComboboxContent>
            <ComboboxInput placeholder='Fruit' showTrigger={false} />
            <ComboboxList>
              {(fruit: string) => (
                <ComboboxItem key={fruit} value={fruit}>
                  {fruit}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      const trigger = screen.getByRole('combobox', { name: 'Favorite' });
      await expect.element(trigger).toHaveTextContent('No favorite');
      await trigger.click();
      await screen.getByRole('option', { name: 'Banana' }).click();
      await expect.element(trigger).toHaveTextContent('Banana');
    });
  });

  describe('ComboboxTrigger()', () => {
    it('opens and closes the popup, with a chevron after its content', async () => {
      const screen = await render(
        <Combobox items={FRUITS}>
          <ComboboxTrigger aria-label='Fruits' />
          <ComboboxContent>
            <ComboboxInput placeholder='Fruit' showTrigger={false} />
            <ComboboxList>
              {(fruit: string) => (
                <ComboboxItem key={fruit} value={fruit}>
                  {fruit}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      const trigger = screen.getByRole('combobox', { name: 'Fruits' });
      expect(trigger.element().querySelector('svg')).not.toBeNull();
      await trigger.click();
      await expect.element(screen.getByRole('listbox')).toBeVisible();
      await trigger.click();
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('ComboboxInput()', () => {
    it('filters the items by the typed text', async () => {
      const screen = await render(<Fruits />);
      await userEvent.fill(screen.getByPlaceholder('Fruit'), 'a');
      await expect.element(screen.getByRole('option', { name: 'Apple' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'Apricot' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'Cherry' })).not.toBeInTheDocument();
    });

    it('has a button at its end that opens the popup', async () => {
      const screen = await render(<Fruits />);
      await screen.getByRole('button', { name: 'Open popup' }).click();
      await expect.element(screen.getByRole('listbox')).toBeVisible();
    });

    it('has no button that opens the popup when showTrigger is false', async () => {
      const screen = await render(<Fruits showTrigger={false} />);
      await expect
        .element(screen.getByRole('button', { name: 'Open popup' }))
        .not.toBeInTheDocument();
    });

    it('has a button that clears the value with showClear, beside the trigger', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await render(
        <Fruits defaultValue='Cherry' showClear onValueChange={onValueChange} />,
      );
      await expect.element(screen.getByRole('button', { name: 'Open popup' })).toBeVisible();
      await screen.getByRole('button', { name: 'Clear selection' }).click();
      expect(onValueChange.mock.lastCall?.[0]).toBeNull();
      expect(inputValue(screen.getByPlaceholder('Fruit').element())).toBe('');
    });

    it('has no button that clears the value without showClear', async () => {
      const screen = await render(<Fruits defaultValue='Cherry' />);
      await expect.element(screen.getByRole('button', { name: 'Open popup' })).toBeVisible();
      await expect
        .element(screen.getByRole('button', { name: 'Clear selection' }))
        .not.toBeInTheDocument();
    });

    it('passes its ref to the input', async () => {
      function Focused() {
        const ref = useRef<HTMLInputElement>(null);
        return (
          <Combobox items={FRUITS}>
            <ComboboxInput ref={ref} placeholder='Fruit' />
            <Button
              onClick={() => {
                ref.current?.focus();
              }}
            >
              Focus
            </Button>
          </Combobox>
        );
      }
      const screen = await render(<Focused />);
      await screen.getByRole('button', { name: 'Focus' }).click();
      await expect.element(screen.getByPlaceholder('Fruit')).toHaveFocus();
    });

    it('takes the classes of its box, such as a width', async () => {
      await render(<Fruits className='w-40' />);
      expect(slot('input-group').getBoundingClientRect().width).toBe(160);
    });
  });

  describe('ComboboxContent()', () => {
    it('stands below the field, as wide as it', async () => {
      const screen = await render(<Fruits className='w-40' />);
      await screen.getByPlaceholder('Fruit').click();
      const popup = slot('combobox-content');
      const field = slot('input-group').getBoundingClientRect();
      await expect.poll(() => popup.getBoundingClientRect().top).toBeGreaterThan(field.bottom);
      // The layout's width, which the popup's zoom while it opens leaves alone.
      expect(popup.offsetWidth).toBe(field.width);
    });

    it('stands below the trigger, as wide as it, when the field is in the popup', async () => {
      const screen = await render(
        <Combobox items={FRUITS}>
          <ComboboxTrigger
            aria-label='Favorite'
            render={<Button variant='outline' className='w-32' />}
          >
            <ComboboxValue placeholder='No favorite' />
          </ComboboxTrigger>
          <ComboboxContent>
            <ComboboxInput placeholder='Fruit' showTrigger={false} />
            <ComboboxList>
              {(fruit: string) => (
                <ComboboxItem key={fruit} value={fruit}>
                  {fruit}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      const trigger = screen.getByRole('combobox', { name: 'Favorite' });
      await trigger.click();
      await expect.element(screen.getByRole('listbox')).toBeInTheDocument();
      const popup = slot('combobox-content');
      const box = trigger.element().getBoundingClientRect();
      await expect.poll(() => popup.getBoundingClientRect().top).toBeGreaterThan(box.bottom);
      expect(popup.offsetWidth).toBe(box.width);
    });

    it('stands below the anchor it is given rather than the field', async () => {
      function Anchored() {
        const anchor = useRef<HTMLDivElement>(null);
        return (
          <Combobox items={FRUITS}>
            <div className='flex flex-col gap-4'>
              <ComboboxInput placeholder='Fruit' className='w-32' />
              <div ref={anchor} data-testid='anchor' className='h-4 w-60' />
            </div>
            <ComboboxContent anchor={anchor}>
              <ComboboxList>
                {(fruit: string) => (
                  <ComboboxItem key={fruit} value={fruit}>
                    {fruit}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        );
      }
      const screen = await render(<Anchored />);
      await screen.getByPlaceholder('Fruit').click();
      await expect.element(screen.getByRole('listbox')).toBeInTheDocument();
      const popup = slot('combobox-content');
      const box = screen.getByTestId('anchor').element().getBoundingClientRect();
      await expect.poll(() => popup.getBoundingClientRect().top).toBeGreaterThan(box.bottom);
      expect(popup.offsetWidth).toBe(box.width);
    });

    it('stands below the box of chips, with no anchor from the caller', async () => {
      const screen = await render(<Favorites defaultValue={['Apple']} />);
      await screen.getByPlaceholder('Add a fruit').click();
      const popup = slot('combobox-content');
      const chips = slot('combobox-chips').getBoundingClientRect();
      await expect.poll(() => popup.getBoundingClientRect().top).toBeGreaterThan(chips.bottom);
      expect(popup.offsetWidth).toBe(chips.width);
    });

    it('stands below the anchor it is given rather than the box of chips', async () => {
      function Anchored() {
        const anchor = useRef<HTMLDivElement>(null);
        return <Favorites defaultValue={['Apple']} anchor={anchor} />;
      }
      const screen = await render(<Anchored />);
      await screen.getByPlaceholder('Add a fruit').click();
      await expect.element(screen.getByRole('listbox')).toBeInTheDocument();
      const popup = slot('combobox-content');
      const box = screen.getByTestId('anchor').element().getBoundingClientRect();
      await expect.poll(() => popup.getBoundingClientRect().top).toBeGreaterThan(box.bottom);
      expect(popup.offsetWidth).toBe(box.width);
    });
  });

  describe('ComboboxList()', () => {
    it('scrolls once it is taller than 18 rem less a field', async () => {
      const many = Array.from({ length: 60 }, (_item, index) => `Item ${index}`);
      const screen = await render(
        <Combobox items={many}>
          <ComboboxInput placeholder='Fruit' />
          <ComboboxContent>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>,
      );
      await screen.getByPlaceholder('Fruit').click();
      const list = screen.getByRole('listbox').element();
      // 18 rem less 2.25 rem, at 16 px a rem.
      await expect.poll(() => list.getBoundingClientRect().height).toBe(252);
      expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    });
  });

  describe('ComboboxItem()', () => {
    it('is picked with the arrow keys and Enter, on the accent background', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await render(<Fruits onValueChange={onValueChange} />);
      await screen.getByPlaceholder('Fruit').click();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      const second = screen.getByRole('option', { name: 'Apricot' });
      await expect.element(second).toHaveAttribute('data-highlighted');
      await expect.element(second).not.toHaveStyle({ backgroundColor: TRANSPARENT });
      await expect
        .element(screen.getByRole('option', { name: 'Apple' }))
        .toHaveStyle({ backgroundColor: TRANSPARENT });
      await userEvent.keyboard('{Enter}');
      expect(onValueChange.mock.lastCall?.[0]).toBe('Apricot');
    });

    it('shows a check mark while it is picked', async () => {
      const screen = await render(<Fruits defaultValue='Cherry' />);
      await screen.getByPlaceholder('Fruit').click();
      const picked = screen.getByRole('option', { name: 'Cherry' });
      await expect.element(picked).toHaveAttribute('data-selected');
      expect(picked.element().querySelector('svg')).not.toBeNull();
      expect(
        screen.getByRole('option', { name: 'Apple' }).element().querySelector('svg'),
      ).toBeNull();
    });

    it('is not picked while disabled', async () => {
      const screen = await render(<Groups />);
      await screen.getByPlaceholder('Fruit').click();
      const disabled = screen.getByRole('option', { name: 'Leek' });
      await expect.element(disabled).toHaveAttribute('aria-disabled', 'true');
      await disabled.click({ force: true });
      expect(inputValue(screen.getByPlaceholder('Fruit').element())).toBe('');
    });
  });

  describe('ComboboxGroup()', () => {
    it('holds the items of its group', async () => {
      const screen = await render(<Groups />);
      await screen.getByPlaceholder('Fruit').click();
      const fruits = screen.getByRole('group', { name: 'Fruits' });
      await expect.element(fruits.getByRole('option', { name: 'Cherry' })).toBeVisible();
      await expect.element(fruits.getByRole('option', { name: 'Carrot' })).not.toBeInTheDocument();
    });
  });

  describe('ComboboxGroupLabel()', () => {
    it('shows over its group and names it', async () => {
      const screen = await render(<Groups />);
      await screen.getByPlaceholder('Fruit').click();
      await expect.element(screen.getByText('Vegetables')).toBeVisible();
      await expect.element(screen.getByRole('group', { name: 'Vegetables' })).toBeInTheDocument();
    });
  });

  describe('ComboboxCollection()', () => {
    it('renders the items of its group that match the typed text', async () => {
      const screen = await render(<Groups />);
      await userEvent.fill(screen.getByPlaceholder('Fruit'), 'a');
      const fruits = screen.getByRole('group', { name: 'Fruits' });
      await expect.element(fruits.getByRole('option', { name: 'Apple' })).toBeVisible();
      await expect.element(fruits.getByRole('option', { name: 'Cherry' })).not.toBeInTheDocument();
    });
  });

  describe('ComboboxEmpty()', () => {
    it('shows while no item matches', async () => {
      const screen = await render(<Fruits />);
      await screen.getByPlaceholder('Fruit').click();
      await expect.element(screen.getByText('No such fruit')).not.toBeInTheDocument();
      // It stays in the page while items match, with no height.
      expect(slot('combobox-empty').getBoundingClientRect().height).toBe(0);
      await userEvent.fill(screen.getByPlaceholder('Fruit'), 'zzz');
      await expect.element(screen.getByText('No such fruit')).toBeVisible();
    });
  });

  describe('ComboboxSeparator()', () => {
    it('draws a line between the groups', async () => {
      const screen = await render(<Groups />);
      await screen.getByPlaceholder('Fruit').click();
      await expect.element(screen.getByRole('listbox')).toBeVisible();
      const separator = slot('combobox-separator');
      // The layout's height, which the popup's zoom while it opens leaves alone.
      expect(separator.offsetHeight).toBe(1);
      expect(getComputedStyle(separator).backgroundColor).not.toBe(TRANSPARENT);
    });
  });

  describe('ComboboxChips()', () => {
    it('holds a chip for each picked value, and the input', async () => {
      const screen = await render(<Favorites defaultValue={['Apple', 'Cherry']} />);
      const chips = slot('combobox-chips');
      expect(chips.querySelectorAll('[data-slot="combobox-chip"]')).toHaveLength(2);
      expect(chips.contains(screen.getByPlaceholder('Add a fruit').element())).toBe(true);
    });

    it('gives its box to the ref it is given too', async () => {
      const chipsRef = createRef<HTMLDivElement>();
      const screen = await render(<Favorites defaultValue={['Apple']} chipsRef={chipsRef} />);
      expect(chipsRef.current).toBe(slot('combobox-chips'));
      // The popup still stands below the box.
      await screen.getByPlaceholder('Add a fruit').click();
      const popup = slot('combobox-content');
      const chips = slot('combobox-chips').getBoundingClientRect();
      await expect.poll(() => popup.getBoundingClientRect().top).toBeGreaterThan(chips.bottom);
    });
  });

  describe('ComboboxChip()', () => {
    it('shows its value, with a button that removes it', async () => {
      const onValueChange = vi.fn<(value: readonly string[]) => void>();
      const screen = await render(
        <Favorites defaultValue={['Apple', 'Banana']} onValueChange={onValueChange} />,
      );
      await expect.element(screen.getByText('Banana')).toBeVisible();
      const remove = screen.getByRole('button', { name: 'Remove Banana' });
      await expect.element(remove).toBeVisible();
      await remove.click();
      expect(onValueChange.mock.lastCall?.[0]).toStrictEqual(['Apple']);
      await expect.element(screen.getByText('Banana')).not.toBeInTheDocument();
    });

    it('names its remove button Remove when removeLabel is left out', async () => {
      const screen = await render(
        <Combobox items={FRUITS} multiple defaultValue={['Apple']}>
          <ComboboxChips>
            <ComboboxChip>Apple</ComboboxChip>
          </ComboboxChips>
        </Combobox>,
      );
      await expect.element(screen.getByRole('button', { name: 'Remove' })).toBeVisible();
    });

    it('has no button that removes it when showRemove is false', async () => {
      const screen = await render(<Favorites defaultValue={['Cherry']} />);
      await expect.element(screen.getByText('Cherry')).toBeVisible();
      await expect
        .element(screen.getByRole('button', { name: 'Remove Cherry' }))
        .not.toBeInTheDocument();
    });
  });

  describe('ComboboxChipList()', () => {
    it('shows a chip for each picked value without a limit', async () => {
      const screen = await render(
        <Picked values={['Apple', 'Banana', 'Cherry']} limit={undefined} />,
      );
      await expect.element(screen.getByText('Cherry')).toBeVisible();
      expect(chipTexts()).toStrictEqual(['Apple', 'Banana', 'Cherry']);
      expect(document.querySelector('[data-slot="combobox-chip-more"]')).toBeNull();
    });

    it('shows the first chips and a chip of the others while the field has no focus', async () => {
      const screen = await render(
        <Picked values={['Apple', 'Apricot', 'Banana', 'Cherry']} limit={2} />,
      );
      await expect.element(screen.getByText('Apricot')).toBeVisible();
      expect(chipTexts()).toStrictEqual(['Apple', 'Apricot']);
      const more = slot('combobox-chip-more');
      await expect.element(screen.getByText('+2', { exact: true })).toBeVisible();
      await expect.element(screen.getByText('2 more', { exact: true })).toBeInTheDocument();
      // It has the look of a chip.
      const chip = getComputedStyle(slot('combobox-chip'));
      expect(getComputedStyle(more).backgroundColor).toBe(chip.backgroundColor);
      expect(getComputedStyle(more).height).toBe(chip.height);
    });

    it('shows no chip of the others while the picked values are within the limit', async () => {
      const screen = await render(<Picked values={['Apple', 'Banana']} limit={2} />);
      await expect.element(screen.getByText('Banana')).toBeVisible();
      expect(document.querySelector('[data-slot="combobox-chip-more"]')).toBeNull();
    });

    it('shows every chip while the field has the focus, and hides them again after it', async () => {
      const screen = await render(
        <>
          {/* Above the field, so that the popup below it doesn't cover it. */}
          <Button>Elsewhere</Button>
          <Picked values={['Apple', 'Apricot', 'Banana', 'Cherry']} limit={1} />
        </>,
      );
      await screen.getByPlaceholder('Add a fruit').click();
      await expect.poll(chipTexts).toStrictEqual(['Apple', 'Apricot', 'Banana', 'Cherry']);
      expect(document.querySelector('[data-slot="combobox-chip-more"]')).toBeNull();
      // The popup closes first, since the button isn't found by its role
      // while the popup is open.
      await userEvent.keyboard('{Escape}');
      await screen.getByRole('button', { name: 'Elsewhere' }).click();
      await expect.poll(chipTexts).toStrictEqual(['Apple']);
      await expect.element(screen.getByText('+3', { exact: true })).toBeVisible();
    });

    it('shows every chip after a press on the chip of the others, with the input focused', async () => {
      const screen = await render(<Picked values={['Apple', 'Banana', 'Cherry']} limit={1} />);
      await userEvent.click(slot('combobox-chip-more'));
      await expect.poll(chipTexts).toStrictEqual(['Apple', 'Banana', 'Cherry']);
      await expect.element(screen.getByPlaceholder('Add a fruit')).toHaveFocus();
    });

    it('keeps every chip while the focus moves from the input to a chip', async () => {
      const screen = await render(<Picked values={['Apple', 'Banana', 'Cherry']} limit={1} />);
      await screen.getByPlaceholder('Add a fruit').click();
      await userEvent.keyboard('{Escape}{ArrowLeft}');
      await expect
        .poll(() => document.activeElement?.getAttribute('data-slot'))
        .toBe('combobox-chip');
      expect(chipTexts()).toStrictEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('keeps every chip while a press in the popup passes the focus through it', async () => {
      const screen = await render(<Picked values={['Apple', 'Banana', 'Cherry']} limit={1} />);
      await userEvent.fill(screen.getByPlaceholder('Add a fruit'), 'zz');
      await expect.poll(chipTexts).toStrictEqual(['Apple', 'Banana', 'Cherry']);
      // Records each chip of the others that shows, however briefly.
      let collapsed = false;
      const observer = new MutationObserver(() => {
        collapsed ||= document.querySelector('[data-slot="combobox-chip-more"]') !== null;
      });
      observer.observe(document.body, { childList: true, subtree: true });
      await screen.getByText('No such fruit').click();
      await expect.element(screen.getByPlaceholder('Add a fruit')).toHaveFocus();
      observer.disconnect();
      expect(collapsed).toBe(false);
      expect(chipTexts()).toStrictEqual(['Apple', 'Banana', 'Cherry']);
    });

    it('names the chip of the others by moreLabel', async () => {
      const screen = await render(
        <Picked
          values={['Apple', 'Banana', 'Cherry']}
          limit={0}
          moreLabel={(count) => `and ${count} others`}
        />,
      );
      await expect.element(screen.getByText('and 3 others')).toBeInTheDocument();
      expect(chipTexts()).toStrictEqual([]);
    });

    it('renders a chip for each picked object, at its index', async () => {
      const screen = await render(
        <Combobox items={GROUPS[0]?.items} multiple defaultValue={GROUPS[0]?.items}>
          <ComboboxChips>
            <ComboboxChipList>
              {(entry: Entry, index: number) => (
                <ComboboxChip>{`${index + 1}. ${entry.label}`}</ComboboxChip>
              )}
            </ComboboxChipList>
          </ComboboxChips>
        </Combobox>,
      );
      await expect.element(screen.getByText('2. Cherry')).toBeVisible();
      expect(chipTexts()).toStrictEqual(['1. Apple', '2. Cherry']);
    });

    it('keeps the chip of a value that stays picked, by its value', async () => {
      const screen = await render(
        <Picked values={['Apple', 'Banana', 'Cherry']} limit={undefined} />,
      );
      const banana = slot('combobox-chip').nextElementSibling;
      await screen.getByRole('button', { name: 'Remove Apple' }).click();
      await expect.element(screen.getByText('Apple')).not.toBeInTheDocument();
      expect(slot('combobox-chip')).toBe(banana);
    });

    it('collapses once the focus leaves through the popup', async () => {
      const screen = await render(
        <>
          {/* Above the field, so that the popup below it doesn't cover it. */}
          <div data-testid='outside' className='h-8 w-8' />
          <Combobox items={FRUITS} multiple defaultValue={['Apple', 'Banana', 'Cherry']}>
            <ComboboxChips className='w-64'>
              <ComboboxChipList limit={1}>
                {(value) => <ComboboxChip>{value}</ComboboxChip>}
              </ComboboxChipList>
              <ComboboxChipsInput placeholder='Add a fruit' />
            </ComboboxChips>
            <ComboboxContent>
              <ComboboxEmpty>
                <Button>Add it</Button>
              </ComboboxEmpty>
              <ComboboxList>
                {(fruit: string) => (
                  <ComboboxItem key={fruit} value={fruit}>
                    {fruit}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </>,
      );
      await userEvent.fill(screen.getByPlaceholder('Add a fruit'), 'zz');
      await screen.getByRole('button', { name: 'Add it' }).click();
      await expect.element(screen.getByRole('button', { name: 'Add it' })).toHaveFocus();
      await expect.poll(chipTexts).toStrictEqual(['Apple', 'Banana', 'Cherry']);
      // A press outside, on an element that takes no focus, leaves the focus
      // nowhere.
      await screen.getByTestId('outside').click();
      await expect.poll(chipTexts).toStrictEqual(['Apple']);
    });

    it('collapses once the popup closes with the focus in it', async () => {
      const screen = await render(<ClosingPopup />);
      await userEvent.fill(screen.getByPlaceholder('Add a fruit'), 'zz');
      await screen.getByRole('button', { name: 'Close' }).click();
      await expect.element(screen.getByRole('button', { name: 'Close' })).not.toBeInTheDocument();
      await expect.poll(chipTexts).toStrictEqual(['Apple']);
    });

    it('collapses once a focused element leaves the open popup', async () => {
      const screen = await render(<VanishingButton />);
      await userEvent.fill(screen.getByPlaceholder('Add a fruit'), 'zz');
      await screen.getByRole('button', { name: 'Hide' }).click();
      await expect.element(screen.getByRole('button', { name: 'Hide' })).not.toBeInTheDocument();
      await expect.element(screen.getByText('Hidden')).toBeInTheDocument();
      await expect.poll(chipTexts).toStrictEqual(['Apple']);
    });

    it.each([
      ['with the popup open', ''],
      ['after Escape closes the popup', '{Escape}'],
    ])('collapses once Tab moves the focus on, %s', async (_description, keys) => {
      const screen = await render(
        <>
          <Picked values={['Apple', 'Banana', 'Cherry']} limit={1} />
          <Button>Next</Button>
        </>,
      );
      await screen.getByPlaceholder('Add a fruit').click();
      await expect.poll(chipTexts).toStrictEqual(['Apple', 'Banana', 'Cherry']);
      await userEvent.keyboard(`${keys}{Tab}`);
      await expect.poll(() => document.activeElement?.textContent).toBe('Next');
      await expect.poll(chipTexts).toStrictEqual(['Apple']);
    });

    it('keeps the chip of an object by itemToStringValue, for a new but equal object', async () => {
      const items = GROUPS[0]?.items ?? [];
      const field = (value: readonly Entry[]) => (
        <Combobox
          items={items}
          multiple
          value={[...value]}
          itemToStringValue={(entry: Entry) => entry.value}
        >
          <ComboboxChips>
            <ComboboxChipList>
              {(entry: Entry) => <ComboboxChip>{entry.label}</ComboboxChip>}
            </ComboboxChipList>
          </ComboboxChips>
        </Combobox>
      );
      const screen = await render(field(items));
      const apple = slot('combobox-chip');
      await screen.rerender(field(items.map((entry) => ({ ...entry }))));
      expect(chipTexts()).toStrictEqual(['Apple', 'Cherry']);
      expect(slot('combobox-chip')).toBe(apple);
    });

    it('keeps the chip of an object that stays picked, by its identity', async () => {
      const screen = await render(
        <Combobox items={GROUPS[0]?.items} multiple defaultValue={GROUPS[0]?.items}>
          <ComboboxChips>
            <ComboboxChipList>
              {(entry: Entry) => (
                <ComboboxChip removeLabel={`Remove ${entry.label}`}>{entry.label}</ComboboxChip>
              )}
            </ComboboxChipList>
          </ComboboxChips>
        </Combobox>,
      );
      const cherry = slot('combobox-chip').nextElementSibling;
      await screen.getByRole('button', { name: 'Remove Apple' }).click();
      await expect.poll(chipTexts).toStrictEqual(['Cherry']);
      expect(slot('combobox-chip')).toBe(cherry);
    });

    it.each([-1, 1.5, Number.NaN])('throws for a limit of %s', async (limit) => {
      const call = async () => {
        await render(<Picked values={['Apple']} limit={limit} />);
      };
      await expect(call()).rejects.toThrow(
        new Error(`'limit' must be undefined or a non-negative integer, got ${String(limit)}`),
      );
    });
  });

  describe('ComboboxChipsInput()', () => {
    it('filters the items, and a pick adds a chip', async () => {
      const onValueChange = vi.fn<(value: readonly string[]) => void>();
      const screen = await render(
        <Favorites defaultValue={['Apple']} onValueChange={onValueChange} />,
      );
      await userEvent.fill(screen.getByPlaceholder('Add a fruit'), 'ba');
      await expect.element(screen.getByRole('option', { name: 'Cherry' })).not.toBeInTheDocument();
      await screen.getByRole('option', { name: 'Banana' }).click();
      expect(onValueChange.mock.lastCall?.[0]).toStrictEqual(['Apple', 'Banana']);
      const chips = slot('combobox-chips');
      expect(chips.querySelectorAll('[data-slot="combobox-chip"]')).toHaveLength(2);
    });
  });
});
