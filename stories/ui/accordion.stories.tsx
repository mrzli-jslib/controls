import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect } from 'storybook/test';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../src';

const ITEMS: ReactNode = (
  <>
    <AccordionItem value='fees'>
      <AccordionTrigger>What are the fees?</AccordionTrigger>
      <AccordionContent>None for a day pass, and a small one for a guided tour.</AccordionContent>
    </AccordionItem>
    <AccordionItem value='hours'>
      <AccordionTrigger>When is it open?</AccordionTrigger>
      <AccordionContent>
        <p>From 9:30 to 16:00 on the days the museum is open.</p>
        <p>
          See the <a href='#calendar'>calendar</a> for the holidays.
        </p>
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value='closed' disabled>
      <AccordionTrigger>Can I visit at night?</AccordionTrigger>
      <AccordionContent>Not yet.</AccordionContent>
    </AccordionItem>
  </>
);

const meta: Meta<typeof Accordion<string>> = {
  title: 'Layout/Accordion',
  component: Accordion,
  render: (args) => (
    <Accordion {...args} className='w-72'>
      {ITEMS}
    </Accordion>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

// The accordion is controlled: `value`, the list of the open items, is an arg,
// and each click writes it back.
export const Playground: Story = {
  args: { value: [], multiple: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Accordion
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
        className='w-72'
      >
        {ITEMS}
      </Accordion>
    );
  },
};

export const SeveralOpen: Story = { args: { multiple: true, defaultValue: ['fees', 'hours'] } };

export const OpensWhenClicked: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'What are the fees?' }));
    await expect(
      canvas.getByText('None for a day pass, and a small one for a guided tour.'),
    ).toBeVisible();
  },
};
