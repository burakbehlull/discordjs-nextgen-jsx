import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import type { FileLoadTransform } from 'discordjs-nextgen';

const OUTPUT_SUFFIX = '.__nextgen_jsx__.mjs';

function isJsxSourceFile(filePath: string): boolean {
  return filePath.endsWith('.jsx') || filePath.endsWith('.tsx');
}

function getOutputPath(filePath: string): string {
  const extension = path.extname(filePath);
  return filePath.slice(0, -extension.length) + OUTPUT_SUFFIX;
}

export const jsxFileTransform: FileLoadTransform = async (filePath) => {
  if (!isJsxSourceFile(filePath)) {
    return null;
  }

  const source = await fs.promises.readFile(filePath, 'utf8');
  const result = ts.transpileModule(source, {
    fileName: filePath,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      jsxImportSource: 'discordjs-nextgen-jsx',
      allowJs: true,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
    },
    reportDiagnostics: false,
  });

  const outputPath = getOutputPath(filePath);
  await fs.promises.writeFile(outputPath, result.outputText, 'utf8');
  return outputPath;
};
