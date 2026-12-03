import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Checkbox } from '../../../src/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '../../../src/ui/field';
import { Input } from '../../../src/ui/input';
import { themeColor } from '../theme-color';

describe('field', () => {
  describe('Field()', () => {
    it('lays out its parts in a column by default', async () => {
      const screen = await render(
        <Field>
          <FieldLabel htmlFor='symbol'>Symbol</FieldLabel>
          <Input id='symbol' />
        </Field>,
      );
      const label = screen.getByText('Symbol').element().getBoundingClientRect();
      const input = screen.getByRole('textbox').element().getBoundingClientRect();
      expect(input.top).toBeGreaterThanOrEqual(label.bottom);
      expect(input.left).toBe(label.left);
    });

    it('lays out its parts in a row when it is horizontal', async () => {
      const screen = await render(
        <Field orientation='horizontal' data-testid='field'>
          <FieldLabel htmlFor='symbol'>Symbol</FieldLabel>
          <Input id='symbol' className='w-24' />
        </Field>,
      );
      await expect
        .element(screen.getByTestId('field'))
        .toHaveAttribute('data-orientation', 'horizontal');
      const label = screen.getByText('Symbol').element().getBoundingClientRect();
      const input = screen.getByRole('textbox').element().getBoundingClientRect();
      expect(input.left).toBeGreaterThanOrEqual(label.right);
      expect(input.top).toBeLessThan(label.bottom);
    });

    it('lays out a responsive field in a column in a narrow group, and in a row in a wide one', async () => {
      const screen = await render(
        <div>
          <FieldGroup className='w-60'>
            <Field orientation='responsive'>
              <FieldLabel htmlFor='narrow'>Narrow</FieldLabel>
              <Input id='narrow' />
            </Field>
          </FieldGroup>
          <FieldGroup className='w-[600px]'>
            <Field orientation='responsive'>
              <FieldLabel htmlFor='wide'>Wide</FieldLabel>
              <Input id='wide' className='w-24' />
            </Field>
          </FieldGroup>
        </div>,
      );
      const narrowLabel = screen.getByText('Narrow').element().getBoundingClientRect();
      const narrowInput = screen.getByLabelText('Narrow').element().getBoundingClientRect();
      expect(narrowInput.top).toBeGreaterThanOrEqual(narrowLabel.bottom);
      const wideLabel = screen.getByText('Wide').element().getBoundingClientRect();
      const wideInput = screen.getByLabelText('Wide').element().getBoundingClientRect();
      expect(wideInput.left).toBeGreaterThanOrEqual(wideLabel.right);
    });

    it('shows its text in the destructive color with data-invalid', async () => {
      const screen = await render(
        <div>
          <Field data-invalid='true'>
            <FieldLabel htmlFor='bad'>Bad</FieldLabel>
          </Field>
          <Field>
            <FieldLabel htmlFor='good'>Good</FieldLabel>
          </Field>
        </div>,
      );
      expect(getComputedStyle(screen.getByText('Bad').element()).color).not.toBe(
        getComputedStyle(screen.getByText('Good').element()).color,
      );
    });

    it('balances the text of a description in a horizontal field only', async () => {
      const screen = await render(
        <div>
          <Field orientation='horizontal'>
            <FieldDescription>Horizontal</FieldDescription>
          </Field>
          <Field>
            <FieldDescription>Vertical</FieldDescription>
          </Field>
        </div>,
      );
      expect(getComputedStyle(screen.getByText('Horizontal').element()).textWrapStyle).toBe(
        'balance',
      );
      expect(getComputedStyle(screen.getByText('Vertical').element()).textWrapStyle).not.toBe(
        'balance',
      );
    });

    it('takes the classes of its caller, such as a gap', async () => {
      const screen = await render(
        <Field data-testid='field' className='gap-6'>
          <FieldLabel htmlFor='symbol'>Symbol</FieldLabel>
        </Field>,
      );
      expect(getComputedStyle(screen.getByTestId('field').element()).rowGap).toBe('24px');
    });

    it('is a group that its aria-label names', async () => {
      const screen = await render(
        <Field aria-label='Price'>
          <Input aria-label='Amount' />
        </Field>,
      );
      await expect.element(screen.getByRole('group', { name: 'Price' })).toBeVisible();
    });
  });

  describe('FieldLabel()', () => {
    it('names the control it is for', async () => {
      const screen = await render(
        <Field>
          <FieldLabel htmlFor='symbol'>Symbol</FieldLabel>
          <Input id='symbol' />
        </Field>,
      );
      await expect.element(screen.getByRole('textbox', { name: 'Symbol' })).toBeVisible();
    });

    it('dims in a disabled field', async () => {
      const screen = await render(
        <div>
          <Field data-disabled='true'>
            <FieldLabel htmlFor='off'>Off</FieldLabel>
          </Field>
          <Field>
            <FieldLabel htmlFor='on'>On</FieldLabel>
          </Field>
        </div>,
      );
      expect(getComputedStyle(screen.getByText('Off').element()).opacity).toBe('0.5');
      expect(getComputedStyle(screen.getByText('On').element()).opacity).toBe('1');
    });

    it('is a card with a border when it wraps a field, whose checkbox it checks on a click', async () => {
      const screen = await render(
        <FieldLabel htmlFor='terms' data-testid='card'>
          <Field orientation='horizontal'>
            <FieldContent>
              <FieldTitle>Terms</FieldTitle>
              <FieldDescription>Accept them.</FieldDescription>
            </FieldContent>
            <Checkbox id='terms' />
          </Field>
        </FieldLabel>,
      );
      const card = screen.getByTestId('card').element();
      expect(getComputedStyle(card).borderTopWidth).toBe('1px');
      expect(getComputedStyle(card).borderTopColor).toBe(themeColor('--border'));
      await screen.getByText('Accept them.').click();
      await expect.element(screen.getByRole('checkbox')).toBeChecked();
    });
  });

  describe('FieldDescription()', () => {
    it('is muted text', async () => {
      const screen = await render(<FieldDescription>The ticker.</FieldDescription>);
      expect(getComputedStyle(screen.getByText('The ticker.').element()).color).not.toBe(
        getComputedStyle(document.body).color,
      );
    });
  });

  describe('FieldGroup()', () => {
    it('puts its fields in a column with a gap of 12 px', async () => {
      const screen = await render(
        <FieldGroup data-testid='group'>
          <Field>
            <FieldLabel htmlFor='name'>Name</FieldLabel>
            <Input id='name' />
          </Field>
          <Field>
            <FieldLabel htmlFor='city'>City</FieldLabel>
            <Input id='city' />
          </Field>
        </FieldGroup>,
      );
      expect(getComputedStyle(screen.getByTestId('group').element()).rowGap).toBe('12px');
      const name = screen.getByLabelText('Name').element().getBoundingClientRect();
      const city = screen.getByText('City').element().getBoundingClientRect();
      expect(city.top).toBeCloseTo(name.bottom + 12);
    });

    it('has a gap of 8 px as a checkbox group', async () => {
      const screen = await render(
        <FieldGroup data-testid='group' data-slot='checkbox-group'>
          <Field orientation='horizontal'>
            <Checkbox id='email' />
            <FieldLabel htmlFor='email'>Email</FieldLabel>
          </Field>
        </FieldGroup>,
      );
      expect(getComputedStyle(screen.getByTestId('group').element()).rowGap).toBe('8px');
    });
  });

  describe('FieldSet()', () => {
    it('is a fieldset named by its legend', async () => {
      const screen = await render(
        <FieldSet>
          <FieldLegend>Account</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor='name'>Name</FieldLabel>
              <Input id='name' />
            </Field>
          </FieldGroup>
        </FieldSet>,
      );
      await expect.element(screen.getByRole('group', { name: 'Account' })).toBeVisible();
    });

    describe('gaps', () => {
      interface Example {
        readonly description: string;
        readonly slot: string;
        readonly expected: string;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'has a gap of 12 px around a field group',
          slot: 'field-group',
          expected: '12px',
        },
        {
          description: 'has a gap of 8 px around a checkbox group',
          slot: 'checkbox-group',
          expected: '8px',
        },
        {
          description: 'has a gap of 8 px around a radio group',
          slot: 'radio-group',
          expected: '8px',
        },
      ];
      for (const { description, slot, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <FieldSet data-testid='set'>
              <FieldLegend>Account</FieldLegend>
              <div data-slot={slot}>Fields</div>
            </FieldSet>,
          );
          expect(getComputedStyle(screen.getByTestId('set').element()).rowGap).toBe(expected);
        });
      }
    });
  });

  describe('FieldLegend()', () => {
    it('takes the text size of a caller over its own', async () => {
      const screen = await render(<FieldLegend className='text-lg'>Account</FieldLegend>);
      expect(getComputedStyle(screen.getByText('Account').element()).fontSize).toBe('18px');
    });

    it('has a legend that is larger than its label look', async () => {
      const screen = await render(
        <FieldSet>
          <FieldLegend>Account</FieldLegend>
          <FieldLegend variant='label'>Small</FieldLegend>
        </FieldSet>,
      );
      await expect.element(screen.getByText('Small')).toHaveAttribute('data-variant', 'label');
      const legend = parseFloat(getComputedStyle(screen.getByText('Account').element()).fontSize);
      const label = parseFloat(getComputedStyle(screen.getByText('Small').element()).fontSize);
      expect(legend).toBeGreaterThan(label);
    });
  });

  describe('FieldSeparator()', () => {
    it('shows its text in the middle of a line', async () => {
      const screen = await render(
        <div className='w-60'>
          <FieldSeparator data-testid='separator'>Or</FieldSeparator>
        </div>,
      );
      await expect.element(screen.getByText('Or')).toBeVisible();
      await expect.element(screen.getByRole('separator')).toBeInTheDocument();
      await expect.element(screen.getByTestId('separator')).toHaveAttribute('data-content', 'true');
      const text = screen.getByText('Or').element().getBoundingClientRect();
      const line = screen.getByRole('separator').element().getBoundingClientRect();
      expect(line.width).toBe(240);
      expect(Math.abs(text.top + text.height / 2 - line.top)).toBeLessThan(2);
    });

    it('is a plain line without text', async () => {
      const screen = await render(<FieldSeparator data-testid='separator' />);
      await expect
        .element(screen.getByTestId('separator'))
        .toHaveAttribute('data-content', 'false');
    });
  });

  describe('FieldError()', () => {
    describe('valid', () => {
      it('shows its children with the role alert', async () => {
        const screen = await render(<FieldError>Enter a symbol</FieldError>);
        await expect.element(screen.getByRole('alert')).toHaveTextContent('Enter a symbol');
      });

      it('shows the message of one error as text', async () => {
        const screen = await render(<FieldError errors={[{ message: 'Required' }]} />);
        const alert = screen.getByRole('alert');
        await expect.element(alert).toHaveTextContent('Required');
        expect(alert.element().querySelector('ul')).toBeNull();
      });

      it('shows the same message once, and drops an error without one', async () => {
        const screen = await render(
          <FieldError errors={[{ message: 'Required' }, undefined, {}, { message: 'Required' }]} />,
        );
        const alert = screen.getByRole('alert');
        await expect.element(alert).toHaveTextContent('Required');
        expect(alert.element().querySelector('ul')).toBeNull();
      });

      it('shows several messages as a list', async () => {
        const screen = await render(
          <FieldError errors={[{ message: 'Too short' }, { message: 'No digits' }]} />,
        );
        await expect.element(screen.getByRole('listitem').first()).toHaveTextContent('Too short');
        await expect.element(screen.getByRole('listitem').nth(1)).toHaveTextContent('No digits');
      });

      it('shows its children over its errors', async () => {
        const screen = await render(
          <FieldError errors={[{ message: 'Required' }]}>Custom</FieldError>,
        );
        await expect.element(screen.getByRole('alert')).toHaveTextContent('Custom');
      });

      it('shows nothing without children or messages', async () => {
        const screen = await render(
          <div data-testid='box'>
            <FieldError />
            <FieldError errors={[]} />
            <FieldError errors={[undefined, {}]} />
          </div>,
        );
        expect(screen.getByTestId('box').element().childElementCount).toBe(0);
      });
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly errors: unknown;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'a string',
          errors: 'Required',
          message: `'errors' must be an array, got "Required"`,
        },
        {
          description: 'an entry that is a string',
          errors: ['Required'],
          message: `'errors' must have only objects and undefined, got "Required"`,
        },
        {
          description: 'an entry that is null',
          // oxlint-disable-next-line unicorn/no-null
          errors: [null],
          message: `'errors' must have only objects and undefined, got null`,
        },
        {
          description: 'a message that is a number',
          errors: [{ message: 5 }],
          message: `'errors' must have only messages that are strings, got 5`,
        },
      ];
      for (const { description, errors, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            // oxlint-disable-next-line typescript/no-unsafe-type-assertion
            await render(<FieldError errors={errors as undefined} />);
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }
    });
  });
});
