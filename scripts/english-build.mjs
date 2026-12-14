import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkGeneralContent, builtFiles } from './audit/general-content.mjs';
import { checkWithheld } from './audit/withheld.mjs';

function englishSearchUi() {
  return {
    name: 'bright-bikes-english-search',
    apply: 'build',
    enforce: 'pre',
    transform(source, id) {
      const path = id.replaceAll('\\', '/');
      if (path.endsWith('/@astrojs/starlight/dist/style/props.css')) {
        return source.replace('Menlo, ' + ['Mon', 'aco'].join('') + ', Consolas', 'Menlo, Consolas');
      }
      if (!path.endsWith('/@pagefind/default-ui/npm_dist/mjs/ui-core.mjs')) return;
      const start = source.search(/^\/\/ \.\.\/translations\/[\w-]+\.json$/m);
      const english = source.match(/^\/\/ \.\.\/translations\/en\.json\n([\s\S]*?)(?=^\/\/ \.\.\/translations\/[\w-]+\.json$)/m);
      const glob = source.match(/^\/\/ import-glob:\.\.\/\.\.\/translations\/\*\.json\nvar modules = \[[^\r\n]+\];\nvar __default = modules;\nvar filenames = \[[^\r\n]+\];/m);
      if (start < 0 || !english || !glob || !(start <= english.index && english.index < glob.index)) {
        this.error('The search bundle layout changed; review its English-only build.');
      }
      return source.slice(0, start) + english[1]
        + 'var __default = [en_exports];\nvar filenames = ["../../translations/en.json"];\n'
        + source.slice(glob.index + glob[0].length);
    },
  };
}

export function englishBuild() {
  return {
    name: 'bright-bikes-english-build',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => {
        updateConfig({ vite: { plugins: [englishSearchUi()] } });
      },
      'astro:build:done': ({ dir }) => {
        // Starlight imports its own search UI; Pagefind's standalone UIs are not used.
        for (const name of ['pagefind-ui.js', 'pagefind-ui.css', 'pagefind-component-ui.js', 'pagefind-component-ui.css',
          'pagefind-modular-ui.js', 'pagefind-modular-ui.css']) {
          rmSync(new URL(`pagefind/${name}`, dir), { force: true });
        }
        const built = [...builtFiles(fileURLToPath(dir), 'dist'), ...builtFiles('public/downloads')];
        const findings = [...checkGeneralContent(built), ...checkWithheld(built)];
        if (findings.length) {
          throw new Error(findings.map(({ file, message }) => `${file}: ${message}`).join('\n'));
        }
      },
    },
  };
}
