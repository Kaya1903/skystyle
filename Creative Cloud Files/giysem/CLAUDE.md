# SkyStyle

- Before proposing to publish any change to the widget or the engine, run the routine in
  [CHECKS.md](CHECKS.md) and report the result of every step, including what was not checked.
- Every bug found gets a test in `check.html` first (see it fail), then the fix.
- `check.html` is local only; `cloudflare/build.sh` does not publish it.
- Pushing goes live. Push only when the user says so.
