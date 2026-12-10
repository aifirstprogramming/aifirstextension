# Lab run: 2026-12-10, Linux, v1.15.0 release acceptance

```
date:            2026-12-10
os / version:    Ubuntu 24.04.5 LTS (LXC container copilot-lab), XFCE on TigerVNC :1
vscode builds:   1.104.0 (f220831ea2d946c0dcb0f3eaa480eb435a2c1260), 1.149.1 (b26542a094470aaf60ce086474e7ff20588b3d0f)
copilot chat:    built in, 0.77.0 (1.149.1)
account state:   signed out with fresh temporary profiles (1.104.0, 1.149.1); Copilot Free in the existing signed-in 1.149.1 profile
harness:         copilot (default) for the chat panel; inline chat uses neither
bridge setting:  chat.agentHost.byokModels.enabled = true (default)
extension vsix:  ai-first-programming-v1.15.0.vsix from the draft release v1.15.0 (content v2.2.0),
                 sha256 f272fecb50ebf7289a53fdcf829e37d0a134159daf24ee06c8c90a0ad713d069 (matches the release's .sha256)
```

Book prompts: "Ask for the user's name and print it" (`py-2-08`), "Write intro code using both a short data type and an int data type." (`java-2-03`), and the two prompts new in content v2.2.0: the Patient / PriorityQueue prompt (`java-8-13`) and the FarmersMarketApp streams prompt (`java-9-06`). Every inserted or returned code block was compared with the book response from the VSIX's own content files: identical, except that the chat panel's **Insert At Cursor** leaves off the file's final newline.

For the signed-in runs, `aiFirst.trace` was turned on in the test folder's workspace settings; the trace's `match` lines confirm `py-2-08`, `java-2-03`, `java-8-13` and `java-9-06`. Captured fixtures were deleted from the lab profile afterwards and are not included.

## Screenshots

The signed-in screenshots have the account avatar blanked.

- 01: 1.104.0, fresh profile: both books in the Books panel and the walkthrough with Find Book Example first.
- 02: 1.104.0: Find Book Example in `acc.py` after `# acc`: "Insert it into acc.py, line 2?"
- 03: 1.104.0: Find Book Example in an empty `ShortIntTypes` class: "Replace the code in ShortIntTypes.java with it?"
- 04: 1.104.0: the new `java-8-13` prompt in an empty `Patient.java` matches "Hospital emergency room triage with a PriorityQueue".
- 05: 1.149.1, fresh profile: Books panel and walkthrough.
- 06: 1.149.1: the new `java-9-06` prompt in `FarmersMarketApp.java` matches "Update farmers' market app to sort, limit, and deduplicate results".
- 07: 1.149.1: after Replace, the file holds the book code with `.sorted(Comparator.comparing(MarketProduct::getName))` and `.limit(2)`.
- 08: signed in, inline chat with AI First in an empty saved `scratch.py`: `py-2-08` with Keep/Undo.
- 09: signed in, inline chat with AI First in an empty saved `ShortIntTypes` class: `java-2-03` inside the class with Keep/Undo.
- 10: signed in, chat panel (Copilot harness) with AI First: `py-2-08` plus the Find Book Example hint; the footer names AI First Programming.
- 11: signed in, chat panel with `Patient.java` open: the `java-8-13` Patient class plus the hint.
- 12: signed in, chat panel with `FarmersMarketApp.java` open: the `java-9-06` code plus the hint.
- 13: deviation: before every window was reloaded, the chat panel answered the `java-8-13` prompt with "I couldn't find a matching example". Another window of the same VS Code instance, opened before the install, was still running 1.14.0 and served the Copilot-harness request (no trace line appeared in the 1.15.0 window). After reloading that window, the same prompt matched (11).

## Notes

- Toasts were clicked with the mouse. Running **Notifications: Focus Notification Toast** from the Command Palette already presses the toast's primary button with the palette's Return, so a second Return types a blank line into the editor. v1.14.0 does the same, so this is a test-procedure quirk, not a change in 1.15.0.
- VS Code 1.150.0 is now the newest Stable release. It is not installed in the lab; this run used 1.149.1, as the v1.14.0 run did.
