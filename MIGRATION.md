# Migration

## Introduction

New major versions of KoliBri are developed with the aim of simplifying maintenance and support and promoting further development.

This means that components, features or functionalities may be removed and technological prerequisites created to promote future innovative change.

- **Maintenance and care strategy:**

  We will always maintain the latest and previous major version of KoliBri. This means that we will fix bugs and close security gaps for these versions. For all other versions, we will no longer provide bug fixes or security updates without further notice.

- **Further development:**

  We will always continue to develop the latest major version of KoliBri. This means that we will provide new features and functionalities for these versions. For all other versions, we will no longer provide any new features or functionalities without further ado.

- **Save an executable version before migration:**

  Before the migration takes place, we recommend checking in an executable version so that there are no uncommitted changes to the source code to be migrated. This means that all changes can be easily tracked and checked during and after the migration.

- **Migrationstool:**

  We provide a migration tool that generally supports the migration of source code with KoliBri. This tool is able to migrate most breaking changes automatically. Further information can be found in the [Tool-Dokumentation (EN)](https://www.npmjs.com/package/@public-ui/kolibri-cli).

  > [!NOTE]
  > The migration tool currently covers React projects (`.jsx`/`.tsx`), Vue single-file components (`.vue`), and HTML/XHTML template projects (for example Angular templates or vanilla custom elements).

- **Help and feedback:**

  If there are any problems with the migration, we are happy to help. Please open an [Issue on GitHub](https://github.com/public-ui/kolibri/issues/new/choose).

## Migration from version 1 to version 2

### Notes on upgrading to version 2

1. **New features in version 2 already available from version 1.7:**

   Most of the new features introduced in version 2 are already available from version 1.7 and higher. This means that applications based on version 1.7 or higher may already have the necessary functions to enable a smooth migration.

2. **Removed properties, components and functionalities were already marked as obsolete in version 1.7 and higher:**

   All features, components and functionalities that were removed in version 2 were already marked as deprecated in version 1.7 and higher. So if you have regularly updated your code base, you should already be prepared to replace these elements.

3. **Migration from version 1.7 minimizes potential changes:**

   A migration from version 1.7 and higher to version 2 will probably require the least adjustments. The likelihood of incompatibilities is low, as most changes and removals have already been marked as obsolete in previous versions.

4. **Migration from version 1.4 is possible:**

   Although a migration from version 1.7 is recommended, it is also possible to migrate from version 1.4 to version 2. Please note, however, that this may require additional adjustments, as some of the necessary functions may only be available from version 1.7.

5. **Note simplified registration:**

   We have simplified the modularization of KoliBri in version 1 and for version 2. The module `@public-ui/core` has been removed and the functionalities moved to the module `@public-ui/components`.

```diff
  - import { register } from '@public-ui/core';
  + import { register } from '@public-ui/components';
  import { defineCustomElements } from '@public-ui/components/loader';
  import { MyTheme } from '...';
  await register(MyTheme, defineCustomElements);
```

### Breaking changes for version 2

You can find more information about Breaking Changes in the documentation [BREAKING_CHANGES.v2.md (EN)](https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v2.md).

### Breaking changes for version 3

You can find more information about Breaking Changes in the documentation [BREAKING_CHANGES.v3.md (EN)](https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v3.md).

### Breaking changes for version 4

You can find more information about Breaking Changes in the documentation [BREAKING_CHANGES.v4.md (EN)](https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v4.md).

### Breaking changes for version 5

You can find more information about Breaking Changes in the documentation [BREAKING_CHANGES.v5.md (EN)](https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v5.md).

## Perform migration

> [!TIP]
> We recommend carrying out the migration with the migration tool. It migrates most breaking changes automatically, also directly from version 1, 2 or 3 to version 5. Further information can be found in the [tool documentation](https://www.npmjs.com/package/@public-ui/kolibri-cli).

### Principle of the migration tool

The migration tool knows neither your application nor its business domain. It therefore works generically:

- It migrates as much as it can, so that the project builds and runs without errors.
- It never deletes content of your application, such as texts, entries of lists, routes or usages of components. Where version 5 has no equivalent, it marks the code, comments it out or lists it in the report.
- For a removed feature, your team chooses the alternative and migrates the application manually. The alternatives are described in [BREAKING_CHANGES.v5.md](https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v5.md).

### Migration with migration tool

1. **Preparation:**

   The project is on an earlier version, all dependencies are installed, the project is executable and all changes are checked in and safely pushed.

2. **Dry run:**

   Run the dry run in the root folder of the project first. It shows the changes without changing the project: `npx @public-ui/kolibri-cli@<version> migrate . --dry-run`

   `<version>` is the version of `@public-ui/components` you upgrade to, e.g. `5.0.0`.

3. **Execute migration:**

   `npx @public-ui/kolibri-cli@<version> migrate .`

   The tool leaves out `node_modules` and the files Git ignores.

4. **Work through the report:**

   The file `kolibri-migration.md` in the root folder lists what is left to do by hand, each with file, line and a link to the documentation.

5. **Check migration:**

   Check the changes with `git diff` and run the application to make sure everything works as expected.

### Perform migration manually

1. **Preparation:**

   The project is on an earlier version, all dependencies are installed, the project is executable and all changes are checked in and safely pushed.

2. **Perform migration:**

   Carry out the breaking changes described in the respective documentation.
