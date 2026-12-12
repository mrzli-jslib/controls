# Chat

The controls for a conversation: messages, bubbles, attachments, code, and a questionnaire. Back to the [README](../../README.md).

## Message: `Message`, `MessageGroup`, `MessageAvatar`, `MessageContent`, `MessageHeader`, `MessageFooter`, `MESSAGE_ALIGNS`

![Message](images/message.png)

One message of a conversation: a `MessageAvatar` beside a `MessageContent`,
which holds a `MessageHeader`, the message's `Bubble`s or `Attachment`s, and a
`MessageFooter`. Its `align` is one of `MESSAGE_ALIGNS` (`'start'` and
`'end'`): at the end the message is mirrored, as a message that the user wrote
is. A `MessageGroup` stacks messages. Its types are `MessageProps` and
`MessageAlign`.

```tsx
<MessageGroup>
  <Message>
    <MessageAvatar>
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
    </MessageAvatar>
    <MessageContent>
      <MessageHeader>Ada, 10:41</MessageHeader>
      <Bubble variant='muted'>
        <BubbleContent>Which fruit is in season?</BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
  <Message align='end'>
    <MessageContent>
      <Bubble>
        <BubbleContent>Plums.</BubbleContent>
      </Bubble>
      <MessageFooter>Read, 10:43</MessageFooter>
    </MessageContent>
  </Message>
</MessageGroup>
```

## Bubble: `Bubble`, `BubbleContent`, `BubbleReactions`, `BubbleGroup`, `BUBBLE_VARIANTS`, `BUBBLE_ALIGNS`, `BUBBLE_REACTIONS_SIDES`, `BUBBLE_REACTIONS_ALIGNS`

![Bubble](images/bubble.png)

A bubble of a conversation: a `Bubble` holds a `BubbleContent` with the text,
and `BubbleReactions` over one of its edges. Its `variant` is one of
`BUBBLE_VARIANTS` and its `align` one of `BUBBLE_ALIGNS`; a bubble in a
`Message` at the end side stands at the end whatever its `align`. The reactions'
`side` is one of `BUBBLE_REACTIONS_SIDES` and their `align` one of
`BUBBLE_REACTIONS_ALIGNS`. `BubbleContent`'s `render` prop renders it as
another element, such as a link or a `<button>`, which then also shows the hover
and the focus. A `BubbleGroup` stacks bubbles. Its types are `BubbleProps`,
`BubbleReactionsProps`, `BubbleVariant`, `BubbleAlign`, `BubbleReactionsSide`
and `BubbleReactionsAlign`.

```tsx
<Bubble variant='muted'>
  <BubbleContent>The orange crate is in the kitchen.</BubbleContent>
  <BubbleReactions>
    <span>+2</span>
  </BubbleReactions>
</Bubble>
```

## Attachment: `Attachment`, `AttachmentMedia`, `AttachmentContent`, `AttachmentTitle`, `AttachmentDescription`, `AttachmentActions`, `AttachmentAction`, `AttachmentTrigger`, `AttachmentGroup`, `ATTACHMENT_STATES`, `ATTACHMENT_SIZES`, `ATTACHMENT_ORIENTATIONS`, `ATTACHMENT_MEDIA_VARIANTS`

![Attachment](images/attachment.png)

A file that goes with a message, or is about to: a card with an
`AttachmentMedia` (an icon or an image), an `AttachmentContent` with its
`AttachmentTitle` and `AttachmentDescription`, and `AttachmentActions`, whose
`AttachmentAction`s are ghost `Button`s. Its `state` is one of
`ATTACHMENT_STATES` (`'idle'`, `'uploading'`, `'processing'`, `'error'` and
`'done'`), its `size` one of `ATTACHMENT_SIZES`, its `orientation` one of
`ATTACHMENT_ORIENTATIONS`, and the media's `variant` one of
`ATTACHMENT_MEDIA_VARIANTS`. An `AttachmentTrigger` covers the card, so that
pressing it does something, and an `AttachmentGroup` scrolls several sideways.
Its types are `AttachmentProps`, `AttachmentMediaProps`, `AttachmentState`,
`AttachmentSize`, `AttachmentOrientation` and `AttachmentMediaVariant`.

```tsx
<Attachment>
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
```

## Marker: `Marker`, `MarkerIcon`, `MarkerContent`, `markerVariants`, `MARKER_VARIANTS`

![Marker](images/marker.png)

A line of muted text in a conversation that is not a message, such as the day, a
change of topic or a note, with an optional `MarkerIcon` before its
`MarkerContent`. Its `variant` is one of `MARKER_VARIANTS`: plain (`'default'`),
between two lines (`'separator'`) or above one (`'border'`). It is a `<div>`;
its `render` prop renders it as another element, such as a link, which is then
underlined. `markerVariants({ variant, className })` returns its classes, for
an element that should look like a marker. Its types are `MarkerProps`,
`MarkerVariant` and `MarkerVariantsOptions`.

```tsx
<Marker variant='separator'>
  <MarkerContent>Yesterday</MarkerContent>
</Marker>
```

## Trace: `Trace`, `TraceLine`, `TraceIcon`, `TraceTitle`, `TraceDescription`, `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent`, `TRACE_STATUSES`

![Trace](images/trace.png)

A list of the steps that something took, such as what an assistant did before it
answered. Each `TraceLine` has a `TraceIcon`, a `TraceTitle` and a
`TraceDescription` in a row of muted text, and a `status`, one of
`TRACE_STATUSES`: `'running'` pulses the title, `'error'` is in the destructive
color and `'pending'` is dimmed. A `TraceCollapsible` is the library's
`Collapsible`: its `TraceCollapsibleTrigger` around a line opens its
`TraceCollapsibleContent` and turns a chevron. Its types are `TraceLineProps`
and `TraceStatus`.

```tsx
<Trace>
  <TraceLine status='running'>
    <TraceTitle>Looking up the plums</TraceTitle>
  </TraceLine>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine>
        <TraceTitle>Looked up the pears</TraceTitle>
        <TraceDescription>1.2 s</TraceDescription>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
```

## Code block: `CodeBlock`, `CodeBlockHeader`, `CodeBlockTitle`, `CodeBlockActions`, `CodeBlockCopyButton`, `CodeBlockContent`, `CodeBlockLine`, `CodeBlockFooter`, `useHighlightedCode`, `CODE_BLOCK_VARIANTS`, `CODE_BLOCK_SIZES`, `CODE_BLOCK_LINE_VARIANTS`

![Code block](images/code-block.png)

A box of code, such as a file or a command's output. `CodeBlock`, outlined
or in the destructive color (`variant`, one of `CODE_BLOCK_VARIANTS`), in one
of `CODE_BLOCK_SIZES`, holds a `CodeBlockContent`, which scrolls, with a
`CodeBlockHeader` and its `CodeBlockTitle` above it and a `CodeBlockFooter`
below it when it has them. The content's children are the code, or its
`CodeBlockLine`s, each with a look of `CODE_BLOCK_LINE_VARIANTS`, such as a
line added in a diff. With `lineNumbers` it numbers its lines from
`startLine`, and with `wrap` long lines wrap. A `CodeBlockActions` ends the
header or the footer, or, as a child of the block, stands over the code and
shows on hover. `CodeBlockCopyButton` shows a check while `copied` is `true`,
and copies nothing itself: its `onClick` writes the code to the clipboard.

`useHighlightedCode` highlights code with a highlighter, one node for each
line. The app creates the highlighter, with the languages and the light and
dark themes that it needs, and passes it, `undefined` while it loads, when
the lines are the plain text, as they are for a language that the highlighter
didn't load. The highlighter is a `CodeHighlighter`, which a Shiki
highlighter fits, as does anything else with its members that also tokenizes
`'ansi'`, so the library doesn't need `shiki`: an app that highlights code
with it installs it itself.
While the code streams in, only its new lines are highlighted. Its props are
`CodeBlockProps`, `CodeBlockContentProps`, `CodeBlockLineProps` and
`CodeBlockCopyButtonProps`, and its types `CodeHighlighting`,
`CodeHighlightingThemes`, `CodeHighlighter`, `CodeHighlighterTokensOptions`,
`CodeHighlighterTokens`, `CodeHighlighterToken`, `CodeBlockVariant`,
`CodeBlockSize` and `CodeBlockLineVariant`.

```tsx
const highlighter = await createHighlighterCore({
  themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
  langs: [import('shiki/langs/typescript.mjs')],
  engine: createJavaScriptRegexEngine(),
});

function FruitsFile({ code }: { readonly code: string }) {
  const [copied, setCopied] = useState(false);
  const lines = useHighlightedCode(code, {
    highlighter,
    language: 'typescript',
    themes: { light: 'github-light', dark: 'github-dark' },
  });
  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>fruits.ts</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton
            copied={copied}
            onClick={() => {
              void navigator.clipboard.writeText(code).then(() => setCopied(true));
            }}
          />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
```

## Message scroller: `MessageScrollerProvider`, `MessageScroller`, `MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerButton`, `useMessageScroller`, `useMessageScrollerScrollable`, `useMessageScrollerVisibility`, `MESSAGE_SCROLLER_BUTTON_DIRECTIONS`

![Message scroller](images/message-scroller.png)

A conversation that scrolls, built on `@shadcn/react`'s message scroller.
`MessageScrollerProvider` holds its state: it starts at the latest message,
or where `defaultScrollPosition` says (`'start'`, `'end'` or
`'last-anchor'`), and follows new messages with `autoScroll`.
`MessageScroller` fills its box, which needs a height of its own, and holds a
`MessageScrollerViewport`, a region that the keyboard scrolls, with a
`MessageScrollerContent`, a log of `MessageScrollerItem`s 12 px apart. An
item's `messageId` lets `useMessageScroller` scroll to it and
`useMessageScrollerVisibility` report it, and `scrollAnchor` marks the start
of a turn. A `MessageScrollerButton` scrolls to the latest message, or to the
first with `direction='start'`, and shows only while there is something to
scroll toward. `useMessageScrollerScrollable` tells the edges that the
viewport can scroll toward. Its props are `MessageScrollerButtonProps`, and
its types `MessageScrollerCommands`, `MessageScrollerScrollOptions`,
`MessageScrollerScrollable`, `MessageScrollerVisibilityState` and
`MessageScrollerButtonDirection`.

```tsx
<div className='h-80'>
  <MessageScrollerProvider autoScroll>
    <MessageScroller>
      <MessageScrollerViewport>
        <MessageScrollerContent>
          {messages.map((message) => (
            <MessageScrollerItem key={message.id} messageId={message.id}>
              <Message>
                <MessageContent>
                  <Bubble>
                    <BubbleContent>{message.text}</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  </MessageScrollerProvider>
</div>
```

## Questionnaire: `Questionnaire`, `QuestionnaireProgress`, `QuestionnaireItem`, `QuestionnaireTitle`, `QuestionnaireDescription`, `QuestionnaireChoices`, `QuestionnaireChoice`, `QuestionnaireChoiceDescription`, `QuestionnaireInput`, `QuestionnaireError`, `QuestionnaireActions`, `QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext`, `QuestionnaireSubmit`

![Questionnaire](images/questionnaire.png)

A form that asks its questions one at a time, built on `@shadcn/react`'s
questionnaire. `Questionnaire` is a `<form>` whose `QuestionnaireItem`s each
hold a question: a `QuestionnaireTitle`, an optional
`QuestionnaireDescription`, and `QuestionnaireChoices` of
`QuestionnaireChoice`s, radio buttons or, in an item that is `multiple`,
checkboxes, or a `QuestionnaireInput` for a text answer. An item's `name` is
the field of its answers, which `onSubmit` reads with `FormData`. An item that
is `required` must be answered, and its `QuestionnaireError` says so.
`QuestionnaireProgress` shows "Question 1 of 3". `QuestionnaireActions` holds
`QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext` and
`QuestionnaireSubmit`, each shown only where it applies, and each a button
whose `variant` and `size` are a `Button`'s. With `shortcuts`, letters or
numbers pick the choices. The buttons' props are `QuestionnaireActionProps`.

```tsx
<Questionnaire
  onSubmit={(event) => {
    event.preventDefault();
    save(new FormData(event.currentTarget));
  }}
>
  <QuestionnaireProgress />
  <QuestionnaireItem name='fruit' required>
    <QuestionnaireTitle>Which fruit do you like?</QuestionnaireTitle>
    <QuestionnaireChoices>
      <QuestionnaireChoice value='apple'>Apple</QuestionnaireChoice>
      <QuestionnaireChoice value='pear'>Pear</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireError />
  </QuestionnaireItem>
  <QuestionnaireActions>
    <QuestionnairePrevious />
    <QuestionnaireSkip />
    <QuestionnaireNext />
    <QuestionnaireSubmit />
  </QuestionnaireActions>
</Questionnaire>
```
