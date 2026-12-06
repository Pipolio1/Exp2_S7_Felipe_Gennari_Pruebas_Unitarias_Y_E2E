// Jest no soporta `import.meta` (sintaxis ESM) en salida CommonJS.
// Este plugin solo toca los dos usos que aparecen en el código:
// - `import.meta.env` (Vite, en src): se reemplaza por el BASE_URL
//   que usan los servicios y el router durante las pruebas.
// - `import.meta.url` (dependencias de MSW): se reemplaza por la URL
//   file:// del archivo actual, equivalente en CommonJS.
function importMetaPlugin() {
  return {
    name: 'transform-import-meta-for-jest',
    visitor: {
      MetaProperty(path) {
        if (path.node.meta.name !== 'import' || path.node.property.name !== 'meta') {
          return;
        }
        const parent = path.parentPath;
        if (!parent.isMemberExpression()) return;
        const prop = parent.node.property.name;
        if (prop === 'env') {
          parent.replaceWithSourceString('({ BASE_URL: "/" })');
        } else if (prop === 'url') {
          parent.replaceWithSourceString(
            "require('url').pathToFileURL(__filename).href"
          );
        }
      },
    },
  };
}

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [importMetaPlugin],
};
