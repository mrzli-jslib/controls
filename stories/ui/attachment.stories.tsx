import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, X } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import {
  ATTACHMENT_STATES,
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
  Spinner,
} from '../../src';

// A 1 px image that loads at once.
const IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';

const meta: Meta<typeof Attachment> = {
  title: 'Chat/Attachment',
  component: Attachment,
  args: { onClick: fn() },
  render: (args) => (
    <Attachment {...args}>
      <AttachmentMedia>
        <FileText />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>fruit-list.txt</AttachmentTitle>
        <AttachmentDescription>2 KB</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('fruit-list.txt')).toBeVisible();
  },
};

export const States: Story = {
  render: () => (
    <div className='flex flex-col gap-2'>
      {ATTACHMENT_STATES.map((state) => (
        <Attachment key={state} state={state}>
          <AttachmentMedia>{state === 'uploading' ? <Spinner /> : <FileText />}</AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{state}.txt</AttachmentTitle>
            <AttachmentDescription>
              {state === 'error' ? 'Could not upload' : '2 KB'}
            </AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      ))}
    </div>
  ),
};

export const Small: Story = { args: { size: 'sm' } };

export const ExtraSmall: Story = { args: { size: 'xs' } };

export const WithActions: Story = {
  render: (args) => (
    <Attachment {...args}>
      <AttachmentMedia>
        <FileText />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>fruit-list.txt</AttachmentTitle>
        <AttachmentDescription>2 KB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label='Remove fruit-list.txt'>
          <X />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Remove fruit-list.txt' })).toBeVisible();
  },
};

export const Vertical: Story = {
  render: () => (
    <Attachment orientation='vertical'>
      <AttachmentMedia variant='image'>
        <img src={IMAGE} alt='' />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>plums.png</AttachmentTitle>
        <AttachmentDescription>14 KB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label='Remove plums.png'>
          <X />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  ),
};

export const PressedByItsTrigger: Story = {
  render: (args) => (
    <Attachment {...args}>
      <AttachmentContent>
        <AttachmentTitle>fruit-list.txt</AttachmentTitle>
      </AttachmentContent>
      <AttachmentTrigger aria-label='Open fruit-list.txt' />
    </Attachment>
  ),
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open fruit-list.txt' }));
    // The click reaches the attachment's own onClick.
    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const InAGroup: Story = {
  render: () => (
    <div className='w-64'>
      <AttachmentGroup>
        {['apples.txt', 'pears.txt', 'plums.txt', 'cherries.txt'].map((name) => (
          <Attachment key={name}>
            <AttachmentMedia>
              <FileText />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{name}</AttachmentTitle>
            </AttachmentContent>
          </Attachment>
        ))}
      </AttachmentGroup>
    </div>
  ),
};
