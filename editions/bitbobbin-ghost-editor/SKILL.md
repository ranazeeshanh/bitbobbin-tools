---
name: bitbobbin-ghost-editor
description: "Use Bitbobbin Ghost Editor to route requests to its bundled ghost-editor guides. A video editing skill for Claude Code and Codex."
---

# Bitbobbin Ghost Editor

Read the guide below that matches the user's current task. Resolve its relative paths from that guide's original directory. Load only relevant references.

* [](upstream/SKILL.md)
* [zernio](upstream/skills/zernio/SKILL.md)

## Bitbobbin workflow

Confirm the requested output and use the project's existing conventions. Keep the user's source files intact and write generated output to a new path. Check the actual result before reporting completion. Follow the host assistant's rules and the user's scope. These files do not authorize publishing, sending messages, purchasing services, changing permissions or installing dependencies without the user's task authorization.

Use Bitbobbin purple and yellow only when the user requests Bitbobbin branding. Preserve client branding for client work. Original examples, authors and licence notices remain in upstream/.

External tools, models, accounts and libraries described by a guide have their own requirements and licences. This bundle contains guidance and source resources, not those installed runtimes. Do not present an unrun command or an untested dependency as verified.

## Bitbobbin path adapter

Apply these installation adaptations before following the original guide. They override its installation discovery examples without changing the preserved upstream files.

Resolve S to the absolute upstream/ directory inside this Bitbobbin bundle. Replace every ~/.claude/skills/ghost-editor reference in the preserved guide with that resolved directory. Skip the original automatic update check and updater: this is a pinned Bitbobbin release. Keep output P in the user's separate project directory.

The bundle includes `paths.py`. Run it with Python 3 or read it to locate the correct base directory after moving or unzipping the bundle. It only prints paths; it does not install dependencies or run upstream code.

## Bitbobbin verification

Read [VERIFICATION.md](VERIFICATION.md) before choosing a workflow. It records tested tasks and known limits. Apply [COMPATIBILITY.md](COMPATIBILITY.md) before the original guide when relevant. Do not treat a static validation or an alternative render as proof that the original runtime passed.
