#!/usr/bin/env node

/**
 * Dependency Analysis Script
 * Checks which dependencies are actually imported in the codebase
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read package.json
const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const dependencies = Object.keys(packageJson.dependencies || {});
const devDependencies = Object.keys(packageJson.devDependencies || {});

console.log('🔍 Analyzing Dependencies...\n');

// Function to search for imports in files
function searchImports(dir, dependency) {
  const files = [];
  
  function walk(directory) {
    const items = fs.readdirSync(directory);
    
    for (const item of items) {
      const fullPath = path.join(directory, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Skip node_modules, dist, and other build directories
        if (!['node_modules', 'dist', 'build', '.git'].includes(item)) {
          walk(fullPath);
        }
      } else if (stat.isFile() && /\.(js|jsx|ts|tsx)$/.test(item)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        
        // Check for various import patterns
        const patterns = [
          new RegExp(`from ['"]${dependency}['"]`, 'g'),
          new RegExp(`from ['"]${dependency}/`, 'g'),
          new RegExp(`require\\(['"]${dependency}['"]\\)`, 'g'),
          new RegExp(`require\\(['"]${dependency}/`, 'g'),
        ];
        
        if (patterns.some(pattern => pattern.test(content))) {
          files.push(fullPath.replace(path.join(__dirname, '..'), ''));
        }
      }
    }
  }
  
  walk(dir);
  return files;
}

// Analyze production dependencies
console.log('📦 Production Dependencies:\n');
const srcDir = path.join(__dirname, '..', 'src');
const unusedDeps = [];

for (const dep of dependencies) {
  const files = searchImports(srcDir, dep);
  
  if (files.length === 0) {
    console.log(`❌ ${dep} - NOT USED`);
    unusedDeps.push(dep);
  } else {
    console.log(`✅ ${dep} - Used in ${files.length} file(s)`);
    if (files.length <= 3) {
      files.forEach(file => console.log(`   ${file}`));
    }
  }
}

console.log('\n📊 Summary:\n');
console.log(`Total dependencies: ${dependencies.length}`);
console.log(`Used dependencies: ${dependencies.length - unusedDeps.length}`);
console.log(`Unused dependencies: ${unusedDeps.length}`);

if (unusedDeps.length > 0) {
  console.log('\n⚠️  Unused dependencies found:');
  unusedDeps.forEach(dep => console.log(`   - ${dep}`));
  console.log('\nConsider removing with: npm uninstall ' + unusedDeps.join(' '));
} else {
  console.log('\n✨ All dependencies are being used!');
}

console.log('\n💡 Note: This is a basic analysis. Some dependencies might be:');
console.log('   - Used indirectly by other packages');
console.log('   - Required for build/runtime but not imported directly');
console.log('   - Used in configuration files');
console.log('\nAlways verify before removing any dependency!');
