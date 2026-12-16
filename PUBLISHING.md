# Publishing Runner Kode to acode.app

The workflow `.github/workflows/publish.yml` publishes the plugin automatically.

## One-time setup

1. Create an API key at https://acode.app/api-keys
   - keep **Publish updates** checked and select this plugin
   - keys always expire (7 days to 1 year), so set a reminder to rotate it
2. In this repository: **Settings > Secrets and variables > Actions > New repository secret**
   - Name: `ACODE_API_KEY`
   - Value: the key (starts with `acode_`, no spaces, nothing before `acode_`)
3. The plugin must already exist on acode.app. For the very first submission,
   add `create-if-missing: true` to the publish step (the key then also needs **Submit plugins**).

## Every release

```sh
# 1. bump the version in plugin.json AND `const VERSION` in main.js (workflow checks both)
# 2. update changelogs.md (it is packed into the zip and shown on the store)
git commit -am "Release 0.7.1"
git tag v0.7.1          # must equal plugin.json version, with a leading v
git push origin main --tags
```

acode.app rejects a version that is not greater than the live one.
This file is not part of `plugin.zip`.
