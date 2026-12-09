import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useEffect, useState } from 'react';
import { expect, userEvent } from 'storybook/test';

import {
  Card,
  CardContent,
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../../src';

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Grape', 'Lemon', 'Mango'] as const;

const meta: Meta<typeof Carousel> = {
  title: 'Data display/Carousel',
  component: Carousel,
  args: { className: 'mx-10 w-48' },
  render: (args) => (
    <Carousel {...args}>
      <CarouselContent>
        {FRUITS.map((fruit) => (
          <CarouselItem key={fruit}>
            <Card>
              <CardContent className='flex aspect-square items-center justify-center text-lg'>
                {fruit}
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const MovedOnByNext: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next slide' }));
    await expect(canvas.getByRole('button', { name: 'Previous slide' })).toBeEnabled();
  },
};

export const ThreeAtATime: Story = {
  args: { className: 'mx-10 w-96', opts: { align: 'start' } },
  render: (args) => (
    <Carousel {...args}>
      <CarouselContent>
        {FRUITS.map((fruit) => (
          <CarouselItem key={fruit} className='basis-1/3'>
            <div className='flex h-20 items-center justify-center border border-border text-xs'>
              {fruit}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

export const Vertical: Story = {
  args: { className: 'my-10 w-48', orientation: 'vertical' },
  render: (args) => (
    <Carousel {...args}>
      <CarouselContent className='h-24'>
        {FRUITS.map((fruit) => (
          <CarouselItem key={fruit}>
            <div className='flex h-full items-center justify-center border border-border text-xs'>
              {fruit}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  ),
};

function WithCount(): ReactNode {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(1);
  useEffect(() => {
    if (api === undefined) {
      return undefined;
    }
    const update = (): void => {
      setCurrent(api.selectedScrollSnap() + 1);
    };
    api.on('select', update);
    return () => {
      api.off('select', update);
    };
  }, [api]);
  return (
    <div className='mx-10 flex w-48 flex-col gap-2'>
      <Carousel setApi={setApi}>
        <CarouselContent>
          {FRUITS.map((fruit) => (
            <CarouselItem key={fruit}>
              <div className='flex h-20 items-center justify-center border border-border text-xs'>
                {fruit}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <p className='text-center text-xs text-muted-foreground'>
        Slide {current} of {FRUITS.length}
      </p>
    </div>
  );
}

export const CountedThroughTheApi: Story = {
  render: () => <WithCount />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next slide' }));
    await expect(await canvas.findByText('Slide 2 of 6')).toBeVisible();
  },
};
