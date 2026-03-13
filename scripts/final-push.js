#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');

const projectDir = '/vercel/share/v0-project';

try {
  console.log('Pushing fixes to GitHub...');
  
  execSync('git add -A', { cwd: projectDir, stdio: 'inherit' });
  execSync('git commit -m "Remove sync-to-firestore module and use Kokkai API directly"', { cwd: projectDir, stdio: 'inherit' });
  execSync('git push origin HEAD:main', { cwd: projectDir, stdio: 'inherit' });
  
  console.log('Successfully pushed to GitHub!');
} catch (error) {
  console.error('Error pushing to GitHub:', error.message);
  process.exit(1);
}
