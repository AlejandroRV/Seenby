# Security

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately through GitHub: go to the repository's **Security** tab and choose **Report a vulnerability**, or use this link:

https://github.com/AlejandroRV/Seenby/security/advisories/new

Include the steps to reproduce it, the version of Seenby and of Chrome, and what an attacker could do. You should get a reply within a week. Once a fix is released, the report is published with credit to you unless you prefer otherwise.

## What counts

Seenby runs a script inside pages you inspect and renders text and images taken from those pages. Reports of particular interest:

- content from an inspected page that runs script or injects markup inside the side panel
- a page that makes Seenby send requests to a site other than its own
- anything that leaks data from one inspected page to another site

## Supported versions

Only the latest release receives security fixes.
