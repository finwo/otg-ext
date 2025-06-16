#!/usr/bin/env node

const fs            = require('fs');
const path          = require('path');
const esbuild       = require('esbuild');
// const esbuildSvelte = require('esbuild-svelte');
// const preprocess    = require('svelte-preprocess');
const glob          = require('fast-glob');

function pathConvert(arr) {
  return arr
    .slice()
    .sort()
    .reduce((r, a) => {
      const name = a
        .split('/')
        .filter(token => token !== 'src')
        .filter(token => token.substr(0,1) !== '.')
        .join('/')
        .split('.')
        .filter((v,i,a) => i !== a.length-1)
        .join('.')
        ;
      r[name] = path.resolve(__dirname, a);
      return r;
    }, {});
}

function canAccess(path, mode) {
  mode = mode || fs.constants.F_OK;
  try {
    fs.accessSync(path, mode);
    return true;
  } catch {
    return false;
  }
}

const plainEntrypoints = pathConvert(glob.sync(['./src/*.ts']));
const uiEntrypoints    = pathConvert(glob.sync('./src/ui/*.tsx'));

const config = {
  format: 'cjs',
  target: ['chrome108','firefox109'],
  mainFields: ['browser','module','main', 'chrome'],
  bundle: true,
  outdir: __dirname + '/build/base',
  entryPoints: [
    Object.values(plainEntrypoints),
    Object.values(uiEntrypoints),
  ].flat(),
  minify: false,
  jsxFactory: 'm',
  jsxFragment: '"["',
  plugins: [
    // esbuildSvelte({
    //   preprocess: preprocess(),
    // }),
  ],
};

(async () => {

  await esbuild.build(config);

  for(const name of Object.keys(uiEntrypoints)) {
    const nameStyle  = `${config.outdir}/${name}.css`;
    const nameScript = `${config.outdir}/${name}.js`;
    const hasStyle   = canAccess(nameStyle , fs.constants.R_OK);
    const hasScript  = canAccess(nameScript, fs.constants.R_OK);

    fs.writeFileSync(config.outdir + `/${name}.html`, `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>* { box-sizing: border-box; }</style>
    ${hasStyle ? `<link rel="stylesheet" href="../${name}.css}/>` : ''}
  </head>
  <body>
    ${hasScript ? `<script type="text/javascript" src="../${name}.js"></script>` : ''}
  </body>
</html>
`);
    }

})();
