import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Combobox,
  ComboboxChip,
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
} from '../../src';

const meta: Meta<typeof Combobox> = {
  title: 'Inputs/Combobox',
  component: Combobox,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

const FRAMEWORKS = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro'] as const;

function FrameworkList() {
  return (
    <ComboboxList>
      {(framework: string) => (
        <ComboboxItem key={framework} value={framework}>
          {framework}
        </ComboboxItem>
      )}
    </ComboboxList>
  );
}

// Base UI's controlled combobox holds no pick as `null`, not `undefined`.
// oxlint-disable-next-line unicorn/no-null
const NO_PICK = null;

// A field that offers the frameworks, as on a page: the picked framework is
// the `value` arg, which the Controls panel edits and a pick writes back.
export const Playground: Story = {
  args: { items: FRAMEWORKS, value: NO_PICK, disabled: false },
  argTypes: {
    items: { control: false },
    value: { control: 'select', options: [NO_PICK, ...FRAMEWORKS] },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div className='m-4'>
        <Combobox
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        >
          <ComboboxInput placeholder='Pick a framework' showClear className='w-48' />
          <ComboboxContent>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <FrameworkList />
          </ComboboxContent>
        </Combobox>
      </div>
    );
  },
};

// Typing filters the frameworks, and the button at the field's end opens the
// list. The popup is left showing the match.
export const FiltersWhenTyped: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={FRAMEWORKS}>
        <ComboboxInput placeholder='Pick a framework' className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <FrameworkList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Pick a framework'), 'nu');
    const match = await screen.findByRole('option', { name: 'Nuxt.js' });
    await waitFor(async () => {
      await expect(match).toBeVisible();
    });
    await expect(screen.queryByRole('option', { name: 'Remix' })).toBeNull();
  },
};

// A picked framework, with a button that clears it beside the trigger. When it
// opens, it shows every framework while the typed text is still the picked one.
export const WithClear: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={FRAMEWORKS} defaultValue='Astro'>
        <ComboboxInput placeholder='Pick a framework' showClear className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <FrameworkList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByPlaceholderText('Pick a framework'));
    const first = await screen.findByRole('option', { name: 'Next.js' });
    // The popup fades in, so the item is visible once the animation has
    // started to show it.
    await waitFor(async () => {
      await expect(first).toBeVisible();
    });
  },
};

// Open on typed text that matches no framework.
export const Empty: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={FRAMEWORKS} defaultOpen defaultInputValue='Angular'>
        <ComboboxInput placeholder='Pick a framework' className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <FrameworkList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

// A field marked invalid, with a red border.
export const Invalid: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={FRAMEWORKS}>
        <ComboboxInput placeholder='Pick a framework' aria-invalid className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <FrameworkList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

// A picked framework in a field that ignores presses.
export const Disabled: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={FRAMEWORKS} defaultValue='Remix' disabled>
        <ComboboxInput placeholder='Pick a framework' showClear className='w-48' />
        <ComboboxContent>
          <FrameworkList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

interface Produce {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface ProduceGroup {
  readonly label: string;
  readonly items: readonly Produce[];
}

const PRODUCE: readonly ProduceGroup[] = [
  {
    label: 'Fruits',
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'banana', label: 'Banana' },
      { value: 'orange', label: 'Orange' },
    ],
  },
  {
    label: 'Vegetables',
    items: [
      { value: 'carrot', label: 'Carrot' },
      { value: 'lettuce', label: 'Lettuce (disabled)', disabled: true },
      { value: 'spinach', label: 'Spinach' },
    ],
  },
];

// Groups with a line between them, a picked item and a disabled one.
export const Groups: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={PRODUCE} defaultValue={PRODUCE[0]?.items[1]} defaultOpen>
        <ComboboxInput placeholder='Pick produce' className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No produce found.</ComboboxEmpty>
          <ComboboxList>
            {(group: ProduceGroup, index: number) => (
              <Fragment key={group.label}>
                {index > 0 && <ComboboxSeparator />}
                <ComboboxGroup items={group.items}>
                  <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>
                  <ComboboxCollection>
                    {(item: Produce) => (
                      <ComboboxItem key={item.value} value={item} disabled={item.disabled}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxGroup>
              </Fragment>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

const FRUITS = ['Apple', 'Banana', 'Blueberry', 'Grapes', 'Pineapple'] as const;

// A button that shows the picked fruit and opens a popup with the field.
export const FieldInPopup: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={FRUITS}>
        <ComboboxTrigger
          aria-label='Fruit'
          render={<Button variant='outline' className='w-36 justify-between' />}
        >
          <ComboboxValue placeholder='Pick a fruit' />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput placeholder='Search fruits' showTrigger={false} />
          <ComboboxEmpty>No fruit found.</ComboboxEmpty>
          <ComboboxList>
            {(fruit: string) => (
              <ComboboxItem key={fruit} value={fruit}>
                {fruit}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Fruit' });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Grapes' }));
    await waitFor(async () => {
      await expect(trigger).toHaveTextContent('Grapes');
    });
  },
};

function FrameworkChips() {
  return (
    <Combobox items={FRAMEWORKS} multiple defaultValue={['Next.js', 'Astro']}>
      <ComboboxChips className='w-64'>
        <ComboboxValue>
          {(values: readonly string[]) => (
            <>
              {values.map((value) => (
                <ComboboxChip key={value} removeLabel={`Remove ${value}`}>
                  {value}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder='Add a framework' />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <FrameworkList />
      </ComboboxContent>
    </Combobox>
  );
}

// Several frameworks picked, each a chip, with the popup below the whole box.
export const Multiple: Story = {
  render: () => (
    <div className='m-4'>
      <FrameworkChips />
    </div>
  ),
};
