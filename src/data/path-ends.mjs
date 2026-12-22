// Where a path ends, and what comes next. The task path builds in dev only, so its last page
// points to the steps that ship the box to test (critic-task, missing item 2).
// A link shows only when that lab is in the build; until then its name shows as coming soon.
export const PATH_ENDS = {
  'foundations-data-policies': {
    title: 'After the Task path: ship it to test',
    text: 'When you finish the Task path, your helper lives in dev, in an unmanaged solution. The next step exports it as managed and imports it into a test room, with its own connections and values. Or go further first: two optional steps on the Task path add a skill and an MCP server.',
    links: [
      { slug: 'foundations-export-import', label: 'Export and import: dev to test in plain words', path: "Architect's tour" },
      { slug: 'foundations-managed-unmanaged', label: 'Managed or unmanaged: ship it to test', path: 'Autonomous path' },
    ],
  },
};
