# Changelog

The packages follow semantic versioning and share one version. Before 1.0 a minor version may
change interfaces; such changes are listed here.

## 0.4.4 (2026-12-22)

Nothing is removed or renamed.

### Fixes

- `react-admin`: at phone width an opened `ListTable` row shows its details under the title, in the
  full width of the row, instead of in a narrow column beside it. Widths an app sets on its columns
  do not apply to these lines.

## 0.4.3 (2026-12-16)

Nothing is removed or renamed.

Changed in `react-admin`:

- `Repeater` with `groupRows` names each block's group by `rowName`, as inline rows are, instead of
  by the block's title, which can repeat.
- `group` on `CollapsibleRow` also takes a text, the group's name, for rows whose titles repeat.

### Fixes

- `react-admin` forgets selections whose rows leave the list. Delayed repeater edits follow row keys,
  and hiding a postbox retains its fields and their values.
- A tablist keeps an enabled tab in the tab order. Nested dialogs opened together give the inner
  dialog priority, and tall popovers scroll within the space beside their anchor.
- `react-signin` cancels a pending passive redirect when the user starts signing in. The SSO action
  stays available after an issuer outage. Authenticator setup keeps the pending change visible and
  can retry session verification after activation.
- `http` rejects unreadable JSON before schema validation and limits validation diagnostics to the
  request method and response status. `format` handles calendar dates in years 0000–9999.
- `webpush` waits for the configured worker with a deadline and confirms push status after the app
  server accepts the subscription. `disablePush` accepts the worker URL and registration options.
  Notification clicks open the message page when an answer callback throws synchronously.

## 0.4.2 (2026-12-05)

Nothing is removed or renamed.

New in `react-admin`:

- A closed `CollapsibleRow`, also as a `Repeater` block, opens when the browser finds a control
  inside it invalid, outer rows first, so the control takes focus and its message can show. It
  opens through `onReveal` when given (a `Repeater` block never closes this way), else through
  `onToggle`.
- `revealRow(element)` opens the closed rows around an element, so the app can focus it right
  after.
- `Repeater`: `removeBlockedReason` keeps a row the app will not let go. Its remove button does
  nothing, can still be reached and says why.
- `group` on `CollapsibleRow`, and `groupRows` on `Repeater`, make a whole row, its header tools
  and its fields, a group named by its title.

## 0.4.1 (2026-12-05)

Nothing is removed or renamed.

New in `react-admin`, styled by `admin.css`:

- Editing controls: `SegmentedControl`, `Switch` (with a caption for each state) and `InputGroup`
  (text before or after an input).
- Ordered rows: `SortableList` (drag by a handle, or Alt+ArrowUp and Alt+ArrowDown, with each move
  read out), `CollapsibleRow`, `useDisclosureSet` ("expand all", optionally remembered) and
  `Repeater` (add, insert, order, copy and remove rows as blocks or lines, with limits; repeaters
  nest).
- Picking and overlays: `CardPicker` (a searchable, grouped grid of cards with drawings), `Popover`,
  `Dialog` and `Snackbar` (a message with one action, such as undo).
- `TabPanels`, tabs that switch a panel in place, and on `ListTable` the props `detail` (a row's
  detail under it or in its place) and `panel` (across the table, above the rows).
- In Bootstrap's dark scheme the unset washes, rails, selections and notices take dark fallbacks
  instead of light ones.

New in `react-ui`: `pressedBackdrop`, the rule a dialog's backdrop closes by. `useFocusTrap` no
longer takes focus back when it has moved outside the panel by the time it closes.

Fixed:

- `react-admin`: a group row's title in `FormTable` is no longer drawn large by Bootstrap's `legend`
  rules; pagination keeps keyboard focus when the next or previous button disables itself at an end;
  `usePostBoxLayout` reads the layout of a changed `storageKey` without a remount, as `useTheme` of
  `react-ui` does for its theme.
- `react-signin`: focus goes into the authenticator setup when it opens and back to its start button
  when it is cancelled or has expired.
- `react-ui`: the focus trap (`useFocusTrap`, as in `Modal`, the `AppShell` menu and the
  `react-admin` phone menu) keeps Tab inside when the last stop is a radio or `Segmented` group, or
  follows controls Tab cannot reach: hidden ones, those of a disabled fieldset, `tabindex="-1"`.
  Editable regions, `summary` and media controls are reachable. A child's `autoFocus` is no longer
  overridden, and focus still returns to the opener afterwards. A key that a widget inside handled
  itself (`preventDefault`) no longer closes the dialog.
- `react-ui`: `Modal` no longer closes on a press on the scrollbar beside a tall dialog, or on
  another mouse button.
- `react-ui`: `Segmented` stays reachable by Tab while its value matches no option, and leaves
  arrows with a modifier, such as Alt+Left, to the browser. `Progress` keeps `aria-valuenow` within
  its range and leaves it out for a value that is not a number. `Button`, `ButtonLink`, `Input`,
  `Select` and `TextArea` take `ref`.
- `react-ui`, `react-admin`: `Field` and `FormTableRow` treat an `error` of `false`, `null` or `""`,
  as `{problem && "…"}` gives, as no problem instead of marking the control invalid; the same goes
  for the hint or description.
- `react-ui`: in `kit.css`, link buttons keep their variant's colours (a primary one takes
  `--pri-ink`; `danger` and `on` were drawn in the text colour), link buttons in the sidebar and top
  bar take their ink, toasts appear above the phone tab bar, and HomeLedger's light theme draws a
  visible focus ring on its sidebar and top bar.
- `react-admin`: a postbox moved to the top or the bottom keeps keyboard focus.
- `react-signin`: the single sign-on and link buttons work again when the browser's Back restores
  the page that left for the issuer; focus follows between the password and the code steps; a code
  or password that does not fit is announced; the password reveal button no longer reports a pressed
  state on top of its changing name; a failed start of a link says so instead of blaming the
  authenticator.
- `react-i18n`: without a window, as in a server render, `initialLocale` gives the fallback rather
  than the server process's language.

## 0.4.0 (2026-11-29)

- `react-signin`: `SignInCard` shows the single sign-on button alone when `GET /session` says
  `login_configured: false` and single sign-on is offered, as for an owner who has only single
  sign-on right after the first sign-in claimed the account; without single sign-on the password
  form stays. `SecurityPanel` explains the refusal `only_sign_in` (409 on unlinking an account
  that has no password) with the new label `onlySignIn`, in English and Ukrainian; an app with
  its own `SecurityLabels` adds it.
- `react-ui`: a mark inside a card, such as the sign-in card's, takes `--mark-card` and
  `--mark-card-ink`, which default to `--mark` and `--mark-ink`. HomeLedger's light theme sets the
  deep teal there, so its logo no longer turns white on the white card.

## 0.3.0 (2026-11-28)

- `react-signin`, new and published for the first time: the shared sign-in on one backend API.
  `SignInCard` asks for the password (and the login where an app has several accounts), then the
  authenticator code when the server answers `authenticator_required`, and offers single sign-on
  when `GET /federation` says it is enabled, with a passive check once per tab (`skipPassiveCheck`).
  `SecurityPanel` turns an authenticator app on (QR code, key, password and a first code) and off
  (password and a current code), and links or unlinks the single sign-on account; after turning it
  on, it asks `GET /session` and shows the sign-in only when the session ended, and
  `authenticator_off` refreshes it like `authenticator_on`. `createSignInApi` holds the calls,
  `readFederationResult` and `clearFederationResult` the callback's `?signin=` and `?link=` values.
  English and Ukrainian texts; `signin.css` (exported as `@rcooler/react-signin/signin.css`).
- `react-ui`: icons `eye`, `link`, `unlink`, `copy`, `shield-check` and `cloud-off`.
- `react-ui`: `AppShell` takes `scope` (a control under the brand, such as a property selector),
  `account` (the signed-in person at the foot of the sidebar) and `phoneTabs` (a tab bar at the
  bottom of the phone screen, with a last tab that can open the menu), and a nav count can take
  `countTone: "brand"`, drawn in the brand's main colour.

## 0.2.0 (2026-11-28)

- No code changes since 0.1.1. This is the version to install; 0.1.0 and 0.1.1 are deprecated on
  npm.
- Published from the admin-patterns line: `react-signin` and the `react-ui` additions were not in
  it; they follow in 0.3.0.

## 0.1.1 (2026-11-28)

- `react-admin`: `FormTableRow` takes `disabled`, which disables every control of a group row at
  once, as while it saves.
- `react-admin`: the menu link rules of `admin.css` are scoped under `.rc-admin-menu`, so an app's
  global link colour does not win over them.
- The other packages are unchanged; they are released again because the packages share one version.

## 0.1.0 (2026-11-28)

- The packages publish to npmjs as public packages (`publishConfig`), and each carries its own
  `README.md` and `LICENSE`.
- Development moves to Node.js 26 LTS (26.13.1 in `.nvmrc`) with npm 11.20. The packages still
  install on Node.js 24 and later.

- `react-ui`: brand theming. kit.css takes fonts, corners, the main button, the mark and the
  sidebar and phone top bar from tokens on `.app` (`--font`, `--font-display`, `--r-card`,
  `--r-ctl`, `--pri`, `--pri-ink`, `--mark`, `--mark-ink`, `--side*`) whose defaults are today's
  look. `@rcooler/react-ui/brands/homeledger.css` sets HomeLedger's tokens, dark and light.
  `AppShell` takes `brand` (set as `data-brand` on `.app`) and `mark` (the brand's own logo instead
  of an icon); `icon` is optional when `mark` is given.

- `react-admin`, new: admin screen patterns in the familiar publishing-dashboard layout.
  `AdminLayout` (top bar, menu, phone panel with a focus trap), `AdminMenu` (sections with
  submenus, flyouts on hover and focus, folded to icons, counts), `ScreenHeader` with a page
  action, `Notice`, `ListTable` with `ListViews`, `ListSearch`, `BulkActions`, `Pagination`
  (numbered and cursor lists) and `useListSelection`, `PostBox`, `PostBoxes` and
  `usePostBoxLayout`, `FormTable`, `FormTableRow` and `FormActions`, `ScreenOptions` and `NavTabs`
  (the react-ui `Tabs` in the admin look). `admin.css` (exported as `@rcooler/react-admin/admin.css`)
  styles them through `--rc-admin-*` custom properties.

The packages were first developed inside [kit](https://github.com/RCooLeR/kit) and moved here before
either repository was published. Their code is unchanged.

- Licensed under MIT; package manifests point at this repository.
- `webpush/worker`: action buttons. A pushed `actions` list (`open` with a page, `callback` with an
  answer token) becomes notification buttons; a tapped answer button hands its token to the new
  `onAnswer` option, which the app sends to its server. Without `onAnswer` only open buttons show.
  An answer that does not get through (`onAnswer` rejects or resolves with a response that is not
  ok) opens the message's page instead of vanishing.
- `webpush`: a subscription made with a key the server no longer has counts as off in
  `pushStatus`, and `refreshPush` replaces it without a tap and tells the server to forget the old
  address.
- `webpush`: the worker is registered with `updateViaCache: "none"` unless the new `registration`
  option says otherwise; `refreshPush` takes an optional `workerUrl` and then moves a browser to a
  renamed worker or asks for an update. `webpush/worker`: a tap waits `ANSWER_TIMEOUT_MS` (4 s) for
  `onAnswer` before it opens the message's page.
- `http`: a call cancelled or timed out while its body is read ends as an abort or as `timeout`,
  not as `bad_response`.
- `format`: an amount that rounds to zero shows no minus sign.
- `react-ui`: `sortRows` treats `null` and `NaN` as missing values, last in both directions.
- `react-ui`: with modals open on top of each other, only the one opened last answers keys, so one
  Escape closes one dialog.
- `react-ui`: the shared look of the redesign. `kit.css` (exported as `@rcooler/react-ui/kit.css`):
  the tokens, dark by default with a remembered light switch, and the classes of the approved
  previews, plus the parts more than one preview draws. `AppShell`, `useTheme`, the parts (`Card`,
  `Stat`, `Chip`, `Button`, `ButtonLink`, `Row`, `Progress`, `Field`, `Input`, `Select`,
  `TextArea`, `Segmented`, `CheckLine`, `MasterDetail`, `Tabs`, `Plate`, `RowGrid`, `Dot`, `Empty`),
  `Icon`, `IconBadge` and the 71 icons of the previews.
- `react-ui`, changed markup: `Modal`, the toasts and `DataTable` render `kit.css` classes instead of
  Bootstrap's; their props are unchanged. An app moves by loading `@rcooler/react-ui/kit.css` instead
  of Bootstrap and `@rcooler/tokens/tokens.css`, and by putting `ToastProvider` and its modals inside
  `AppShell`. `@rcooler/tokens` is unchanged and no longer needed by such an app.
- `react-ui`: `AppShell` at phone width (760 px and below): a top bar with the brand mark, the current
  page's name and a menu button, and the sidebar as a panel opened from it (closes on choosing an
  entry, Escape, a tap outside or its close button; focus moves in and back; the page behind is
  inert). The menu button is marked while an entry has a count. New optional props: `menuLabel`
  (the menu button's name, `navLabel` by default) and `signOut` (`{ label, onSignOut }`, a button at
  the foot of the sidebar and so in the menu). New `kit.css` classes: `.topbar`, `.scrim`, `.mdot`,
  `.shut`, `.out` and `button.nav`.
- `react-ui`: above 760 px the `AppShell` sidebar stays in view while the page scrolls: as tall as
  the window, with its own scroll when its entries are taller, and the sign-out and footer row
  (new wrapper class `.sfoot`) pinned at its bottom. Sidebar rows no longer shrink when the sidebar
  has a set height, so a label on several lines no longer overlaps the next entry in the phone
  panel either.
- `react-ui`: at 760 px and below the `AppShell` top bar keeps its height on a page shorter than
  the screen; it grew to share the spare height with the page (`.app` gets `align-content:
  flex-start` there).
- Each package exports its source under the `@rcooler/source` condition. Lint, type check and tests
  in this workspace read siblings through it, so they no longer need a build first.

### 0.1.0 (not published)

- `tokens`, `format`, `i18n-core`, `http`, `webpush`.
- `react-ui` (`Modal`, toasts, `DataTable`, `ErrorBoundary`) and `react-i18n` (provider and hook).
- `i18n-core`: `Translator` and `http`'s `Client` declare their members as function properties, so
  they can be destructured; `createTranslator` requires `error.unknown` in its types.
