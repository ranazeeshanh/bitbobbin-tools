# Bitbobbin Ghost Editor

A downloadable Bitbobbin project skill bundle based on `kurbaitaev/ghost-editor` at `daff16f62155f4d21877700dcc69c5b0bfb5a48f`.

## Use

Unzip the archive. Place this entire `bitbobbin-ghost-editor` folder inside your coding agent's project skill directory, or ask your agent to read its `SKILL.md`. The Bitbobbin entry skill routes to the original guides and keeps their relative resources intact. Check your agent's installation instructions; downloading this ZIP does not install a personal skill.

## Included

2 original skill guides, their selected resources, a Bitbobbin router and workflow, pinned source information, and original licence files. The upstream files are unchanged.

## Verification

Source revision, archive structure, entry points and licence inclusion are checked. The upstream scripts and every external runtime have not been executed. Review a guide's requirements before using it.



## Licence

Bitbobbin additions: MIT. Upstream: MIT, with nested licences preserved. Keep `NOTICE`, `UPSTREAM-LICENSE.txt` and all scoped notices in redistributed copies. Third party dependencies and paid services have separate terms.

## Bitbobbin path adapter

Apply these installation adaptations before following the original guide. They override its installation discovery examples without changing the preserved upstream files.

Resolve S to the absolute upstream/ directory inside this Bitbobbin bundle. Replace every ~/.claude/skills/ghost-editor reference in the preserved guide with that resolved directory. Skip the original automatic update check and updater: this is a pinned Bitbobbin release. Keep output P in the user's separate project directory.

The bundle includes `paths.py`. Run it with Python 3 or read it to locate the correct base directory after moving or unzipping the bundle. It only prints paths; it does not install dependencies or run upstream code.

## Bitbobbin verification

Read [VERIFICATION.md](VERIFICATION.md) before choosing a workflow. It records tested tasks and known limits. Apply [COMPATIBILITY.md](COMPATIBILITY.md) before the original guide when relevant. Do not treat a static validation or an alternative render as proof that the original runtime passed.
