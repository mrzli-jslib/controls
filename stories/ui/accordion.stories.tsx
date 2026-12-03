import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../src';

const meta: Meta<typeof Accordion<string>> = {
  title: 'Layout/Accordion',
  component: Accordion,
  render: (args) => (
    <Accordion {...args} className='w-72'>
      <AccordionItem value='fees'>
        <AccordionTrigger>What are the fees?</AccordionTrigger>
        <AccordionContent>None for a limit order, and 0.1% for a market order.</AccordionContent>
      </AccordionItem>
      <AccordionItem value='hours'>
        <AccordionTrigger>When does it trade?</AccordionTrigger>
        <AccordionContent>
          <p>From 9:30 to 16:00 on the days the exchange is open.</p>
          <p>
            See the <a href='#calendar'>calendar</a> for the holidays.
          </p>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value='closed' disabled>
        <AccordionTrigger>Can I trade at night?</AccordionTrigger>
        <AccordionContent>Not yet.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const OneOpen: Story = { args: { defaultValue: ['hours'] } };

export const SeveralOpen: Story = { args: { multiple: true, defaultValue: ['fees', 'hours'] } };

export const OpensWhenClicked: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'What are the fees?' }));
    await expect(
      canvas.getByText('None for a limit order, and 0.1% for a market order.'),
    ).toBeVisible();
  },
};
