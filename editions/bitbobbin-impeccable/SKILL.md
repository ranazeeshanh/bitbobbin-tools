---
name: bitbobbin-impeccable
description: "Use Bitbobbin Impeccable to route requests to its bundled Impeccable guides. A design resource named in a repository collection. Exact version pending."
---

# Bitbobbin Impeccable

Read the guide below that matches the user's current task. Resolve its relative paths from that guide's original directory. Load only relevant references.

* [impeccable](upstream/plugin/skills/impeccable/SKILL.md)

## Bitbobbin workflow

Confirm the requested output and use the project's existing conventions. Keep the user's source files intact and write generated output to a new path. Check the actual result before reporting completion. Follow the host assistant's rules and the user's scope. These files do not authorize publishing, sending messages, purchasing services, changing permissions or installing dependencies without the user's task authorization.

Use Bitbobbin purple and yellow only when the user requests Bitbobbin branding. Preserve client branding for client work. Original examples, authors and licence notices remain in upstream/.

External tools, models, accounts and libraries described by a guide have their own requirements and licences. This bundle contains guidance and source resources, not those installed runtimes. Do not present an unrun command or an untested dependency as verified.

## Bitbobbin path adapter

Apply these installation adaptations before following the original guide. They override its installation discovery examples without changing the preserved upstream files.

For commands from the original guide, explicitly bind CLAUDE_SKILL_DIR to the absolute upstream/plugin/skills/impeccable/ directory inside this bundle, rather than the outer Bitbobbin router directory. Use that same base when replacing skill-base-dir placeholders. Preserve the user's working directory. The launcher may require an external runtime; if unavailable, use the original guide's documented direct-reading fallback. Do not update this pinned source automatically.

The bundle includes `paths.py`. Run it with Python 3 or read it to locate the correct base directory after moving or unzipping the bundle. It only prints paths; it does not install dependencies or run upstream code.

## Bitbobbin verification

Read [VERIFICATION.md](VERIFICATION.md) before choosing a workflow. It records tested tasks and known limits. Do not treat a static validation or an alternative render as proof that the original runtime passed.
