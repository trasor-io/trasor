// Deployment configuration for Node.js only deployment
module.exports = {
  // Ensure only Node.js environment is used
  runtime: 'nodejs-20',
  
  // Build commands - Node.js only
  buildCommand: 'npm run build',
  startCommand: 'npm run start',
  
  // Environment variables for deployment
  env: {
    NODE_ENV: 'production'
  },
  
  // Exclude Python-related files and directories  
  ignore: [
    // Python files and configs
    '*.py',
    'pyproject.toml',
    'setup.py',
    'requirements.txt',
    'runtime.txt',
    'MANIFEST.in',
    'uv.lock',
    '**/uv.lock',
    'example_usage.py',
    'seed_demo_data.py',
    'seed_demo_data_api.py',
    'simulate_agent_activity.py',
    'verifikio.py',
    'verify_package.py',
    '.python-version',
    
    // Python directories and cache
    'trasor/',
    'verifikio/',
    'python-sdk/',
    'tests/',
    'build/',
    '__pycache__/',
    '**/__pycache__/',
    '.pytest_cache/',
    '.cache/',
    '.cache/uv/',
    '**/.cache/uv/',
    '.uv/',
    '**/.uv/',
    '*.egg-info/',
    '.mypy_cache/',
    '.dmypy.json',
    'dmypy.json',
    
    // Python build artifacts
    '*.whl',
    '*.tar.gz',
    '*.pyc',
    '*.pyo',
    '*.pyd',
    '*.so',
    'dist.zip',
    
    // Development and documentation files
    'attached_assets/',
    'DEPLOYMENT.md',
    'DEPLOYMENT_FIXES_APPLIED.md',
    'DEPLOYMENT_FIXES_SUMMARY.md',
    'DEPLOYMENT_READY.md',
    'CHANGELOG.md',
    'BADGE_EXAMPLES.md',
    'PACKAGING_VERIFICATION_REPORT.md',
    'agent_api_example.md',
    'prepare-deployment.sh',
    'cookies.txt',
    
    // Git and editor files
    '.git/',
    '.gitignore',
    '.vscode/',
    '.idea/',
    '*.swp',
    '*.swo',
    '*~',
    
    // OS files
    '.DS_Store',
    'Thumbs.db'
  ]
};