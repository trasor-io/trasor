#!/usr/bin/env node

/**
 * Package validation script for Trasor.io Node.js SDK
 * Run this before publishing to npm
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Trasor.io Node.js SDK - Pre-Publication Validation');
console.log('====================================================');

let errors = [];
let warnings = [];

// 1. Check package.json completeness
console.log('\n📦 Validating package.json...');
try {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  const requiredFields = [
    'name', 'version', 'description', 'main', 'types', 
    'author', 'license', 'repository'
  ];
  
  requiredFields.forEach(field => {
    if (!pkg[field]) {
      errors.push(`Missing required field: ${field}`);
    } else {
      console.log(`  ✅ ${field}: ${JSON.stringify(pkg[field]).substring(0, 50)}...`);
    }
  });
  
  // Check version format
  if (pkg.version && !/^\d+\.\d+\.\d+/.test(pkg.version)) {
    errors.push('Version must follow semver format (x.y.z)');
  }
  
  // Check main file exists
  if (pkg.main && !fs.existsSync(pkg.main)) {
    errors.push(`Main file not found: ${pkg.main}`);
  }
  
  // Check types file exists
  if (pkg.types && !fs.existsSync(pkg.types)) {
    errors.push(`Types file not found: ${pkg.types}`);
  }
  
} catch (error) {
  errors.push(`Invalid package.json: ${error.message}`);
}

// 2. Check required files
console.log('\n📁 Validating file structure...');
const requiredFiles = [
  'index.js',
  'index.d.ts',
  'README.md',
  'LICENSE',
  'package.json'
];

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`  ✅ ${file}`);
  } else {
    errors.push(`Missing required file: ${file}`);
  }
});

// 3. Check file contents
console.log('\n📄 Validating file contents...');

// Check main file
if (fs.existsSync('index.js')) {
  const mainContent = fs.readFileSync('index.js', 'utf8');
  if (mainContent.includes('module.exports')) {
    console.log('  ✅ index.js has proper exports');
  } else {
    errors.push('index.js missing module.exports');
  }
}

// Check TypeScript definitions
if (fs.existsSync('index.d.ts')) {
  const dtsContent = fs.readFileSync('index.d.ts', 'utf8');
  if (dtsContent.includes('export class TrasorClient')) {
    console.log('  ✅ index.d.ts has TrasorClient export');
  } else {
    errors.push('index.d.ts missing TrasorClient export');
  }
}

// Check README
if (fs.existsSync('README.md')) {
  const readmeContent = fs.readFileSync('README.md', 'utf8');
  const checkPoints = [
    { name: 'Installation instructions', pattern: /npm install/ },
    { name: 'Usage examples', pattern: /const.*TrasorClient/ },
    { name: 'API documentation', pattern: /## API Reference/ }
  ];
  
  checkPoints.forEach(check => {
    if (check.pattern.test(readmeContent)) {
      console.log(`  ✅ README has ${check.name}`);
    } else {
      warnings.push(`README missing ${check.name}`);
    }
  });
}

// Check LICENSE
if (fs.existsSync('LICENSE')) {
  const licenseContent = fs.readFileSync('LICENSE', 'utf8');
  if (licenseContent.includes('MIT License')) {
    console.log('  ✅ LICENSE is MIT');
  } else {
    warnings.push('LICENSE may not be MIT format');
  }
}

// 4. Run tests
console.log('\n🧪 Running tests...');
try {
  // Import and test the SDK
  const { TrasorClient, TrasorError } = require('./index.js');
  
  // Test basic instantiation
  const client = new TrasorClient('trasor_live_test123');
  console.log('  ✅ SDK imports and instantiates correctly');
  
  // Test error handling
  try {
    new TrasorClient('invalid_key');
    errors.push('Error handling not working - should throw on invalid key');
  } catch (e) {
    console.log('  ✅ Error handling works correctly');
  }
  
  // Test methods exist
  const methods = ['logEvent', 'getLogs', 'verifyChain', 'getStats'];
  methods.forEach(method => {
    if (typeof client[method] === 'function') {
      console.log(`  ✅ ${method} method exists`);
    } else {
      errors.push(`Missing method: ${method}`);
    }
  });
  
} catch (error) {
  errors.push(`SDK test failed: ${error.message}`);
}

// 5. Check package size
console.log('\n📊 Package size analysis...');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
let totalSize = 0;

if (pkg.files) {
  pkg.files.forEach(file => {
    if (fs.existsSync(file)) {
      const stats = fs.statSync(file);
      const sizeKB = (stats.size / 1024).toFixed(2);
      console.log(`  📄 ${file}: ${sizeKB} KB`);
      totalSize += stats.size;
    }
  });
}

console.log(`  📦 Total package size: ${(totalSize / 1024).toFixed(2)} KB`);

if (totalSize > 1024 * 1024) { // 1MB
  warnings.push('Package size is quite large (>1MB)');
}

// 6. Final validation summary
console.log('\n🎯 Validation Summary');
console.log('===================');

if (errors.length === 0) {
  console.log('✅ All validation checks passed!');
  console.log('✅ Package is ready for npm publication');
  
  console.log('\n📋 Next steps:');
  console.log('1. Check npm package name availability: npm view @trasor/sdk');
  console.log('2. Login to npm: npm login');
  console.log('3. Publish: npm publish');
  console.log('4. Verify: npm view @trasor/sdk');
  
} else {
  console.log('❌ Validation failed!');
  console.log('❌ Please fix the following errors before publishing:');
  errors.forEach(error => console.log(`   • ${error}`));
}

if (warnings.length > 0) {
  console.log('\n⚠️  Warnings (should be addressed):');
  warnings.forEach(warning => console.log(`   • ${warning}`));
}

console.log('\n' + '='.repeat(60));
console.log('Package validation complete');

// Exit with appropriate code
process.exit(errors.length > 0 ? 1 : 0);