# Security

## Report a problem

Please do not open a public issue. Use [Report a vulnerability](https://github.com/user-cube/seatrials/security/advisories/new) in the Security tab, which only the maintainers can read. Say what someone could do with the problem and how to see it.

This project is maintained in free time, so an answer can take some days.

## What is covered

Only the latest version, which is the one published at [seatrials.ruicoelho.dev](https://seatrials.ruicoelho.dev).

The site has no server and no accounts. Progress stays in the browser. The most useful reports are about:

- code that runs because of an imported progress file or a crafted link
- the local review page (`npm run review`), which writes to files on the computer
- the workflows in `.github/workflows`
- a library we publish that has a known vulnerability the site is exposed to

A wrong answer in a question is not a security problem: [open an issue](https://github.com/user-cube/seatrials/issues/new/choose).
