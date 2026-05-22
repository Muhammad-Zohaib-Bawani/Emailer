const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'node_modules', 'node-domexception');
fs.mkdirSync(dir, { recursive: true });

fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({
  name: 'node-domexception',
  version: '1.0.0',
  type: 'module',
  main: 'index.cjs',
  exports: { import: './index.js', require: './index.cjs' }
}, null, 2));

fs.writeFileSync(path.join(dir, 'index.js'), 'export default DOMException;\n');
fs.writeFileSync(path.join(dir, 'index.cjs'), 'module.exports = DOMException;\n');
