import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  Input,
} from '../../src';

const meta: Meta<typeof Field> = {
  title: 'Forms/Field',
  component: Field,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Field {...args} className='w-64'>
      <FieldLabel htmlFor='fruit'>Fruit</FieldLabel>
      <Input id='fruit' placeholder='Apple' />
      <FieldDescription>The fruit, such as Apple.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Fruit'));
    await expect(canvas.getByRole('textbox', { name: 'Fruit' })).toHaveFocus();
  },
};

export const WithError: Story = {
  render: (args) => (
    <Field {...args} data-invalid='true' className='w-64'>
      <FieldLabel htmlFor='fruit'>Fruit</FieldLabel>
      <Input id='fruit' aria-invalid />
      <FieldError errors={[{ message: 'Enter a fruit' }]} />
    </Field>
  ),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => (
    <Field {...args} className='w-72'>
      <Checkbox id='terms' />
      <FieldContent>
        <FieldLabel htmlFor='terms'>Accept the terms</FieldLabel>
        <FieldDescription>You can change this later.</FieldDescription>
      </FieldContent>
    </Field>
  ),
};

export const InASet: Story = {
  render: () => (
    <FieldSet className='w-72'>
      <FieldLegend>Account</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor='name'>Name</FieldLabel>
          <Input id='name' />
        </Field>
        <FieldSeparator>Or</FieldSeparator>
        <Field>
          <FieldLabel htmlFor='email'>Email</FieldLabel>
          <Input id='email' type='email' />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};
