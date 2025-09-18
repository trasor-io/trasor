#!/usr/bin/env tsx

import { readFileSync, writeFileSync } from 'fs';
import { execSync } from 'child_process';
import { join } from 'path';

const PROJECT_ROOT = process.cwd();
const RULES_FILE = join(PROJECT_ROOT, 'client/src/security/signatures/rules.json');
const PACKAGE_JSON_FILE = join(PROJECT_ROOT, 'package.json');

interface SignatureRule {
  id: string;
  type: string;
  title: string;
  pattern: string;
  severity: string;
}

interface RuleBundle {
  version: string;
  timestamp: string;
  rules: SignatureRule[];
}

/**
 * Parse semantic version string and increment patch version
 */
function incrementVersion(version: string): string {
  const parts = version.split('.');
  if (parts.length !== 3) {
    throw new Error(`Invalid version format: ${version}. Expected format: YYYY.MM.PATCH`);
  }
  
  const [year, month, patch] = parts;
  const newPatch = parseInt(patch, 10) + 1;
  
  return `${year}.${month}.${newPatch}`;
}

/**
 * Get current signature version from environment or default
 */
function getCurrentVersion(): string {
  return process.env.AI_AV_SIG_VERSION || '2025.09.0';
}

/**
 * Read existing rules from rules.json
 */
function readExistingRules(): SignatureRule[] {
  try {
    const content = readFileSync(RULES_FILE, 'utf8');
    const rules = JSON.parse(content);
    
    if (Array.isArray(rules)) {
      return rules;
    }
    
    // If it's already a rule bundle format
    if (rules.rules && Array.isArray(rules.rules)) {
      return rules.rules;
    }
    
    throw new Error('Invalid rules.json format');
  } catch (error) {
    console.error('Error reading rules.json:', error);
    throw error;
  }
}

/**
 * Create new rule bundle with version metadata
 */
function createRuleBundle(version: string, rules: SignatureRule[]): RuleBundle {
  return {
    version,
    timestamp: new Date().toISOString(),
    rules
  };
}

/**
 * Write rule bundle to rules.json
 */
function writeRuleBundle(bundle: RuleBundle): void {
  try {
    const content = JSON.stringify(bundle, null, 2);
    writeFileSync(RULES_FILE, content, 'utf8');
    console.log(`✅ Updated rules.json with version ${bundle.version}`);
  } catch (error) {
    console.error('Error writing rules.json:', error);
    throw error;
  }
}

/**
 * Update .env.local with new signature version
 */
function updateEnvVersion(version: string): void {
  try {
    const envFile = join(PROJECT_ROOT, '.env.local');
    let envContent = '';
    
    // Try to read existing .env.local
    try {
      envContent = readFileSync(envFile, 'utf8');
    } catch (error) {
      // File doesn't exist, create new
      console.log('📝 Creating new .env.local file');
    }
    
    // Update or add AI_AV_SIG_VERSION
    const lines = envContent.split('\n');
    let updated = false;
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('AI_AV_SIG_VERSION=')) {
        lines[i] = `AI_AV_SIG_VERSION=${version}`;
        updated = true;
        break;
      }
    }
    
    if (!updated) {
      lines.push(`AI_AV_SIG_VERSION=${version}`);
    }
    
    // Remove empty lines at the end and ensure file ends with newline
    const cleanLines = lines.filter((line, index) => {
      if (line.trim() === '' && index === lines.length - 1) return false;
      return true;
    });
    
    const newContent = cleanLines.join('\n') + '\n';
    writeFileSync(envFile, newContent, 'utf8');
    console.log(`✅ Updated .env.local with AI_AV_SIG_VERSION=${version}`);
  } catch (error) {
    console.error('Error updating .env.local:', error);
    throw error;
  }
}

// Removed updatePackageJsonVersion - not needed since server reads from rules bundle

/**
 * Create git commit with version changes (SECURE: excludes .env.local)
 */
function commitChanges(version: string): void {
  try {
    // Check if .env.local is in .gitignore
    try {
      const gitignoreContent = readFileSync(join(PROJECT_ROOT, '.gitignore'), 'utf8');
      if (!gitignoreContent.includes('.env.local')) {
        console.log('⚠️  WARNING: .env.local is not in .gitignore - refusing to commit');
        return;
      }
    } catch (error) {
      console.log('⚠️  WARNING: Could not verify .gitignore - skipping git commit');
      return;
    }
    
    // Add files to git (SECURE: exclude .env.local to prevent secret leaks)
    execSync('git add client/src/security/signatures/rules.json', { stdio: 'inherit' });
    
    // Create commit
    const commitMessage = `chore: bump AI Antivirus signature version to ${version}

- Updated rules.json with version metadata
- Server will read version from rules bundle
`;
    
    execSync(`git commit -m "${commitMessage}"`, { stdio: 'inherit' });
    console.log(`✅ Created git commit for version ${version}`);
  } catch (error) {
    console.error('Error creating git commit:', error);
    console.log('⚠️  You may need to commit the changes manually');
  }
}

/**
 * Display current rule bundle information
 */
function displayRuleInfo(bundle: RuleBundle): void {
  console.log('\n📊 Rule Bundle Information:');
  console.log(`   Version: ${bundle.version}`);
  console.log(`   Timestamp: ${bundle.timestamp}`);
  console.log(`   Rules Count: ${bundle.rules.length}`);
  
  // Count rules by type and severity
  const typeCount = bundle.rules.reduce((acc, rule) => {
    acc[rule.type] = (acc[rule.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const severityCount = bundle.rules.reduce((acc, rule) => {
    acc[rule.severity] = (acc[rule.severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  console.log(`   Rule Types: ${Object.entries(typeCount).map(([type, count]) => `${type}(${count})`).join(', ')}`);
  console.log(`   Severities: ${Object.entries(severityCount).map(([sev, count]) => `${sev}(${count})`).join(', ')}`);
}

/**
 * Main function
 */
function main(): void {
  console.log('🔄 Bumping AI Antivirus Signature Version...\n');
  
  try {
    // Get current version and calculate new version
    const currentVersion = getCurrentVersion();
    const newVersion = incrementVersion(currentVersion);
    
    console.log(`📈 Version: ${currentVersion} → ${newVersion}`);
    
    // Read existing rules
    const existingRules = readExistingRules();
    console.log(`📋 Found ${existingRules.length} existing rules`);
    
    // Create new rule bundle
    const newBundle = createRuleBundle(newVersion, existingRules);
    
    // Write updated rules.json
    writeRuleBundle(newBundle);
    
    // Update environment variable (for local development)
    updateEnvVersion(newVersion);
    
    // Create git commit (secure: excludes .env.local)
    commitChanges(newVersion);
    
    // Display final information
    displayRuleInfo(newBundle);
    
    console.log(`\n✅ Signature version successfully bumped to ${newVersion}!`);
    console.log(`\n🚀 Next steps:`);
    console.log(`   1. Restart your application to load the new signature bundle`);
    console.log(`   2. Verify security events use the new signature version`);
    console.log(`   3. Set AI_AV_ENABLED=true in your environment to enable scanning`);
    console.log(`   4. Push changes: git push origin main`);
    
  } catch (error) {
    console.error('\n❌ Error bumping signature version:', error);
    process.exit(1);
  }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { incrementVersion, getCurrentVersion, createRuleBundle };