# Contributing to DM Program Studio

Bug reports, accessibility fixes, cross-platform testing, documentation, and creator tools are welcome.

## Report a problem

Open a GitHub Issue with your Studio version, operating system, processor, and steps to reproduce. Include what you expected and what happened. For Player Display issues, mention the monitor or projector setup and whether the problem appears in fullscreen. Use a small sample project with material you can share.

## Send a pull request

1. Fork the repository and create a branch for your change.
2. Install dependencies with `npm ci` and run `npm start` on Windows or macOS.
3. Run `npm run check` and `npm test`. For export changes, also run `npm run smoke:runtime`.
4. Open a pull request with the reason for the change, how you tested it, and screenshots if the interface changed.

For a new dependency or content contribution, include its license and attribution. Contributions to the original source use this repository’s [MIT license](LICENSE). Keep signing vaults, customer activation keys, account tokens, and real campaign saves out of issues and pull requests.

Good first contributions include improving keyboard navigation, reproducing projector fullscreen issues, and documenting a simple map-to-Player-Display workflow.
