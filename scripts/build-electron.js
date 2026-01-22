const esbuild = require('esbuild');
const path = require('path');
const fs = require('fs');

const mainDir = path.join(__dirname, '../src/main');
const outDir = path.join(__dirname, '../dist/main');

// 确保输出目录存在
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function build() {
  console.log('📦 Compiling Electron main process...');

  try {
    // 编译主进程
    await esbuild.build({
      entryPoints: [
        path.join(mainDir, 'index.ts'),
      ],
      bundle: true,
      platform: 'node',
      target: 'node18',
      outdir: outDir,
      external: ['electron', 'electron-store', '@anthropic-ai/sdk'],
      format: 'cjs',
      sourcemap: true,
    });

    // 单独编译 preload 脚本
    await esbuild.build({
      entryPoints: [
        path.join(mainDir, 'preload.ts'),
      ],
      bundle: true,
      platform: 'node',
      target: 'node18',
      outdir: outDir,
      external: ['electron'],
      format: 'cjs',
      sourcemap: true,
    });

    console.log('✅ Electron main process compiled successfully!');
  } catch (error) {
    console.error('❌ Failed to compile:', error);
    process.exit(1);
  }
}

build();
