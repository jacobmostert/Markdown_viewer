import * as esbuild from 'esbuild';

const watchMode = process.argv.includes('--watch');

const options = {
  entryPoints: ['src/app.js'],
  bundle: true,
  outdir: 'dist',
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: !watchMode,
  sourcemap: watchMode,
  assetNames: 'fonts/[name]',
  loader: {
    '.woff2': 'file',
    '.woff': 'file',
    '.ttf': 'file',
  },
  logLevel: 'info',
};

if (watchMode) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await esbuild.build(options);
}
