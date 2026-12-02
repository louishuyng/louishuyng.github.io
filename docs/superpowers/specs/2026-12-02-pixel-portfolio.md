# Under the spacebar

Louis, put one oversized pixel-art spacebar beside your introduction. Lift the keycap and a miniature workbench appears underneath. Two objects on the bench open tools you use. Someone who knows nothing about Neovim should be able to tell a friend whose portfolio they saw and what they found under the key.

![Pixel workbench inside Louis’s spacebar](../../../src/assets/spacebar.webp)

## Why this particular key

Your Neovim configuration sets Space as the *leader*, the first key in a sequence of shortcuts. One sequence makes the idea especially personal. Pressing Space, V, C opens a file picker inside your own dotfiles. A drawer under the illustrated key can do the same thing for a visitor. [Leader setting](https://github.com/louishuyng/dotfiles/blob/25ab06df31d7712f5622425b9aa5b2aa0cee0ea0/nvim/init.lua#L18-L20) · [Config picker](https://github.com/louishuyng/dotfiles/blob/25ab06df31d7712f5622425b9aa5b2aa0cee0ea0/nvim/lua/mappings/editor/telescope.lua#L66-L72)

Put a little two-window monitor beside the drawer. Its label, “Switch terminal sessions,” opens the repository for your Tmux Sessioner extension. You built a way to jump between terminal sessions and windows from Raycast. Together the two objects tell a small story about the kind of software you make for yourself. [Tmux Sessioner](https://github.com/louishuyng/tmux-sessioner-raycast-ext)

## What the references contribute

Robby Leonardi turns a résumé into levels. Scrolling, pressing the down arrow, or swiping moves a visitor through his skills and jobs. The journey demonstrates his work as an animator, but asking a hiring manager to traverse levels would slow access to your engineering experience. Borrow the joy of manipulating one thing. Give it a single action. [Robby Leonardi’s interactive résumé](http://www.rleonardi.com/interactive-resume/)

The pixel artist Waneella gives *Glass Cube* its own image and link on a sparse personal homepage. The artwork carries the visual character while ordinary links lead to other work. Give your spacebar that much room. A terminal prompt and bitmap text would evoke an editor, but another engineer could use the same screen unchanged. The contents beneath the key identify this one as yours. [Waneella’s homepage](https://waneella.com/)

## How it reads and behaves

Show “Louis Huy Nguyen,” his role, Ho Chi Minh City, selected work, and contact as ordinary page content. Set the key at a shallow angle with enough space beneath its front edge to glimpse the drawer. Draw an imaginary workbench. A literal portrait of Louis’s desk would need his own reference photo.

Give the key a visible workbench button. When focused, it toggles once on Enter or Space and announces its expanded state. The next Tab reaches the first revealed link. Let links, buttons, form controls, editable text, and active widgets handle their own keystrokes. [WAI disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)

On the page background, a fresh, unmodified Space returns to the top when the visitor has scrolled to the bottom. Otherwise it toggles the workbench when the illustration is in view. Between those locations Space scrolls normally. Give the bottom action priority if both locations are visible. One held press should finish only its original action, including when scrolling brings the workbench into view. Leave modified keys and already-handled events to the browser or focused widget. Use an instant return when reduced motion is enabled. [MDN on key values](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key) · [Repeated key events](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat) · [Scrolling to a position](https://developer.mozilla.org/en-US/docs/Web/API/Window/scrollTo)

On phones, place the illustration below the introduction and stack the two links underneath when open. Give each link a generous touch area independent of the illustrated object. Use regular text for labels, a visible focus outline, and a still open state when visitors request reduced motion. Keep direct links to the projects in the page text so the work is reachable with scripting disabled.

## One workbench in two lights

Mark Ferrari’s *Living Worlds* changes the light over the course of a day while the scene stays recognizable. Apply that idea to the bench. Keep the object, viewing angle, and light direction fixed. In the light theme, let a short contact shadow anchor the base to the page. In the dark theme, give the desk lamp a small amber pool that picks out the drawer edge. Keep the pixels around the silhouette transparent so the page itself becomes the room. [Living Worlds, from its original creators](https://pixfabrik.com/livingworlds/) · [Time-of-day demo](https://www.effectgames.com/demos/worlds/)

Let the cap lift slowly enough for the eye to follow while the base and its contact shadow remain planted. A second press during travel reverses the cap from its current position. Closing retraces the lift. Put labels on a solid surface where they stay readable over either theme. In reduced-motion mode, change directly between the two poses. [W3C guidance on interaction-triggered animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

Inspect the open and closed scene in both themes at 320 and 1280 CSS pixels. At all eight combinations, check that no rectangular image edge appears, the bench meets its shadow, both link labels remain fully visible when open, and the page scrolls in one direction. With reduced motion enabled, check that opening the bench reveals both links without visible travel. Tab through the open panel, activate a link, return, and close it. The closed panel should contribute zero hidden links to the tab order. [W3C guidance on reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

## A collection of objects on the page

Bruno Simon hands visitors a car and invites them to drive around his portfolio. The object tells them how to explore. Brittany Chiang’s project archive solves a different problem with a column of names that visitors can scan by year. Combine those ideas at the scale of a desk. Give each project one small object tied to its function, such as a split-screen monitor for Tmux Sessioner. Align the project names, put a one-line description beside each, and use the page background and whitespace to group them. Make the sprite and title one link so keyboard visitors reach each project in a single stop. [Bruno Simon’s portfolio](https://bruno-simon.com/) · [Brittany Chiang’s project archive](https://brittanychiang.com/archive)

Keep the workbench note to something Louis could demonstrate. One possible line is “In Neovim, I type `,ni` for my local IP. A capital I gives me my public IP.” The two mappings differ by exactly one letter. Typeset that detail beside the tools as a small personal aside. [Louis’s network shortcuts](https://github.com/louishuyng/dotfiles/blob/25ab06df31d7712f5622425b9aa5b2aa0cee0ea0/nvim/lua/mappings/devops/network.lua#L1-L2)

## How to test whether it sticks

Show the prototype to five people unfamiliar with the site, including two who do not use Vim. Give them 20 seconds to explore, then hide it. Ten minutes later, ask each person to describe the site to a colleague and name one thing Louis made. Aim for four who recall the key and three who can explain either the config drawer or the session switcher. Separately, ask all five to find contact information without touching the illustration. If they remember the pixel art but forget the work, revise the object labels before adding more art.
