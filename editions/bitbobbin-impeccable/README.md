# Bitbobbin Impeccable

A downloadable Bitbobbin project skill bundle based on `pbakaus/impeccable` at `863e10a921be9122f24ed11539c09cc093e3e1b6`.

## Use

Unzip the archive. Place this entire `bitbobbin-impeccable` folder inside your coding agent's project skill directory, or ask your agent to read its `SKILL.md`. The Bitbobbin entry skill routes to the original guides and keeps their relative resources intact. Check your agent's installation instructions; downloading this ZIP does not install a personal skill.

## Included

1 original skill guides, their selected resources, a Bitbobbin router and workflow, pinned source information, and original licence files. The upstream files are unchanged.

## Verification

Source revision, archive structure, entry points and licence inclusion are checked. The upstream scripts and every external runtime have not been executed. Review a guide's requirements before using it.

Skill includes a launcher for the upstream Impeccable runtime; a branded standalone runtime requires additional build/testing. Keep Apache NOTICE.md.

## Licence

Bitbobbin additions: MIT. Upstream: Apache-2.0, with nested licences preserved. Keep `NOTICE`, `UPSTREAM-LICENSE.txt` and all scoped notices in redistributed copies. Third party dependencies and paid services have separate terms.

## Bitbobbin path adapter

Apply these installation adaptations before following the original guide. They override its installation discovery examples without changing the preserved upstream files.

For commands from the original guide, explicitly bind CLAUDE_SKILL_DIR to the absolute upstream/plugin/skills/impeccable/ directory inside this bundle, rather than the outer Bitbobbin router directory. Use that same base when replacing skill-base-dir placeholders. Preserve the user's working directory. The launcher may require an external runtime; if unavailable, use the original guide's documented direct-reading fallback. Do not update this pinned source automatically.

The bundle includes `paths.py`. Run it with Python 3 or read it to locate the correct base directory after moving or unzipping the bundle. It only prints paths; it does not install dependencies or run upstream code.

## Bitbobbin verification

Read [VERIFICATION.md](VERIFICATION.md) before choosing a workflow. It records tested tasks and known limits. Do not treat a static validation or an alternative render as proof that the original runtime passed.
