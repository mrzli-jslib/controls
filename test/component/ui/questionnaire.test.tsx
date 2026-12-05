import type { FormEvent, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import type { ButtonVariant } from '../../../src/ui/button-variants';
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
} from '../../../src/ui/questionnaire';

interface SurveyProps {
  readonly onSubmit?: (answers: Readonly<Record<string, readonly string[]>>) => void;
  readonly titleClassName?: string;
  readonly nextClassName?: string;
}

function Survey({ onSubmit, titleClassName, nextClassName }: SurveyProps): ReactNode {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit?.({
      fruit: data.getAll('fruit').map(String),
      colors: data.getAll('colors').map(String),
      day: data.getAll('day').map(String),
    });
  }
  return (
    <Questionnaire onSubmit={handleSubmit}>
      <QuestionnaireProgress />
      <QuestionnaireItem name='fruit' required>
        <QuestionnaireTitle className={titleClassName}>Which fruit do you like?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value='apple'>
            Apple
            <QuestionnaireChoiceDescription>Crisp and sweet.</QuestionnaireChoiceDescription>
          </QuestionnaireChoice>
          <QuestionnaireChoice value='pear'>Pear</QuestionnaireChoice>
        </QuestionnaireChoices>
        <QuestionnaireError />
      </QuestionnaireItem>
      <QuestionnaireItem name='colors' multiple>
        <QuestionnaireTitle>Which colors do you like?</QuestionnaireTitle>
        <QuestionnaireDescription>Pick any.</QuestionnaireDescription>
        <QuestionnaireChoices>
          <QuestionnaireChoice value='red'>Red</QuestionnaireChoice>
          <QuestionnaireChoice value='blue'>Blue</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name='day'>
        <QuestionnaireTitle>Which day suits you?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireInput aria-label='Day' />
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireSkip />
        <QuestionnaireNext className={nextClassName} />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  );
}

describe('questionnaire', () => {
  describe('Questionnaire()', () => {
    it('shows its progress', async () => {
      const screen = await render(<Survey />);
      await expect.element(screen.getByRole('progressbar')).toHaveTextContent('Question 1 of 3');
    });

    it('shows only the current question', async () => {
      const screen = await render(<Survey />);
      await expect.element(screen.getByText('Which fruit do you like?')).toBeVisible();
      await expect.element(screen.getByText('Which colors do you like?')).not.toBeVisible();
    });

    it('keeps a required question without an answer and shows its error', async () => {
      const screen = await render(<Survey />);
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await expect.element(screen.getByText('Which fruit do you like?')).toBeVisible();
      await expect
        .element(screen.getByRole('group', { name: 'Which fruit do you like?' }))
        .toHaveAttribute('data-invalid');
    });

    it('submits the answers as the form data', async () => {
      const onSubmit = vi.fn<(answers: Readonly<Record<string, readonly string[]>>) => void>();
      const screen = await render(<Survey onSubmit={onSubmit} />);
      await userEvent.click(screen.getByRole('radio', { name: 'Pear' }));
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await userEvent.click(screen.getByRole('checkbox', { name: 'Red' }));
      await userEvent.click(screen.getByRole('checkbox', { name: 'Blue' }));
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await userEvent.fill(screen.getByRole('textbox', { name: 'Day' }), 'Monday');
      await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
        fruit: ['pear'],
        colors: ['red', 'blue'],
        day: ['Monday'],
      });
    });
  });

  describe('QuestionnaireChoice()', () => {
    it('is a radio button in a question of one answer', async () => {
      const screen = await render(<Survey />);
      await expect.element(screen.getByRole('radio', { name: /Apple/u })).toBeInTheDocument();
    });

    it('is a checkbox in a question of several answers', async () => {
      const screen = await render(<Survey />);
      await userEvent.click(screen.getByRole('radio', { name: /Apple/u }));
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await expect.element(screen.getByRole('checkbox', { name: 'Red' })).toBeInTheDocument();
    });

    it('shows its box filled when picked', async () => {
      const screen = await render(<Survey />);
      await userEvent.click(screen.getByRole('radio', { name: 'Pear' }));
      await expect.element(screen.getByRole('radio', { name: 'Pear' })).toBeChecked();
      const box = screen.getByText('Pear').element().previousElementSibling;
      expect(box === null ? '' : getComputedStyle(box).backgroundColor).not.toBe(
        'rgba(0, 0, 0, 0)',
      );
    });
  });

  describe('QuestionnaireTitle()', () => {
    it('stands 8 px above the choices without a description', async () => {
      const screen = await render(<Survey />);
      const title = screen.getByText('Which fruit do you like?').element();
      expect(getComputedStyle(title).marginBottom).toBe('8px');
    });

    it('takes a margin of its caller over its own', async () => {
      const screen = await render(<Survey titleClassName='mb-4' />);
      const title = screen.getByText('Which fruit do you like?').element();
      expect(getComputedStyle(title).marginBottom).toBe('16px');
    });
  });

  describe('QuestionnaireActions()', () => {
    it('shows Skip only for a question that is not required', async () => {
      const screen = await render(<Survey />);
      await expect
        .element(screen.getByRole('button', { name: 'Skip', includeHidden: true }))
        .toHaveAttribute('data-hidden');
      await userEvent.click(screen.getByRole('radio', { name: /Apple/u }));
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await expect
        .element(screen.getByRole('button', { name: 'Skip' }))
        .toHaveAttribute('data-visible');
    });

    it('goes back with Previous', async () => {
      const screen = await render(<Survey />);
      await userEvent.click(screen.getByRole('radio', { name: /Apple/u }));
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
      await expect.element(screen.getByText('Which fruit do you like?')).toBeVisible();
    });

    it('takes a class of its caller over its own on a button', async () => {
      const screen = await render(<Survey nextClassName='h-10' />);
      const next = screen.getByRole('button', { name: 'Next' }).element();
      expect(getComputedStyle(next).height).toBe('40px');
    });

    it('rejects a variant that is not one of the buttons', async () => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const variant = 'plain' as unknown as ButtonVariant;
      const message = `'options.variant' must be one of default, outline, secondary, ghost, destructive, link, got "plain"`;
      const call = async () => {
        await render(
          <Questionnaire>
            <QuestionnaireNext variant={variant} />
          </Questionnaire>,
        );
      };
      await expect(call()).rejects.toThrow(new Error(message));
    });
  });
});
