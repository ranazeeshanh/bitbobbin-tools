# Bitbobbin compatibility notes

Use the chosen Expo SDK's dependency map rather than accepting unrelated latest peer versions. The recorded task used SDK 58.1.4. Its web export worked, but no native iOS or Android execution was performed.

During browser review, a Link using asChild dropped a Pressable style callback in the static export. A plain style object with separately handled press state fixed the rendered tab layout and contrast. Check the actual export rather than relying only on typechecking.

The generated task's dependency audit recorded 13 findings. This guidance bundle does not ship that runtime, and the test does not establish a clean dependency audit. Review current advisories and compatible fixes in any real project.
