import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, userEvent } from 'storybook/test';

import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '../../src';

interface SurveyProps {
  readonly shortcuts?: 'letters' | 'numbers';
  readonly item?: string;
  readonly onItemChange?: (item: string) => void;
}

function Survey({ shortcuts, item, onItemChange }: SurveyProps): ReactNode {
  const [answers, setAnswers] = useState<string>();
  return (
    <div className='flex w-80 flex-col gap-3'>
      <Questionnaire
        shortcuts={shortcuts}
        item={item}
        onItemChange={onItemChange}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setAnswers(
            [...data.entries()]
              .map(([name, value]) => `${name}: ${typeof value === 'string' ? value : value.name}`)
              .join(', '),
          );
        }}
      >
        <QuestionnaireProgress />
        <QuestionnaireItem name='fruit' required>
          <QuestionnaireTitle>Which fruit do you like?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value='apple'>
              Apple
              <QuestionnaireChoiceDescription>Crisp and sweet.</QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice value='pear'>
              Pear
              <QuestionnaireChoiceDescription>Soft and juicy.</QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice value='plum' disabled>
              Plum
              <QuestionnaireChoiceDescription>Out of season.</QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireItem name='colors' multiple>
          <QuestionnaireTitle>Which colors do you like?</QuestionnaireTitle>
          <QuestionnaireDescription>Pick as many as you like.</QuestionnaireDescription>
          <QuestionnaireChoices>
            <QuestionnaireChoice value='red'>Red</QuestionnaireChoice>
            <QuestionnaireChoice value='green'>Green</QuestionnaireChoice>
            <QuestionnaireChoice value='blue'>Blue</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireItem name='day'>
          <QuestionnaireTitle>Which day suits you?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireInput aria-label='Day' placeholder='Monday' />
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireSkip />
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </QuestionnaireActions>
      </Questionnaire>
      {answers === undefined ? undefined : (
        <p className='text-xs text-muted-foreground'>Answers: {answers}</p>
      )}
    </div>
  );
}

const meta: Meta<typeof Questionnaire> = {
  title: 'Chat/Questionnaire',
  component: Questionnaire,
  render: ({ shortcuts, item }) => <Survey shortcuts={shortcuts} item={item} />,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The questionnaire is controlled: `item`, the name of the question it shows, is
// an arg, and each move to another question writes it back.
export const Playground: Story = {
  args: { item: 'fruit' },
  argTypes: {
    item: { control: 'inline-radio', options: ['fruit', 'colors', 'day'] },
    shortcuts: { control: 'inline-radio', options: ['letters', 'numbers'] },
  },
  render: function Render({ shortcuts, item }) {
    const [, updateArgs] = useArgs();
    return (
      <Survey
        shortcuts={shortcuts}
        item={item}
        onItemChange={(next) => {
          updateArgs({ item: next });
        }}
      />
    );
  },
};

export const WithShortcuts: Story = { args: { shortcuts: 'letters' } };

export const AnsweredToTheEnd: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('radio', { name: /Pear/u }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Blue' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Day' }), 'Friday');
    await userEvent.click(canvas.getByRole('button', { name: 'Submit' }));
    await expect(canvas.getByText(/Answers:/u)).toHaveTextContent(
      'Answers: fruit: pear, colors: blue, day: Friday',
    );
  },
};
