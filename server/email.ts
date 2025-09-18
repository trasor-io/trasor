import sgMail from '@sendgrid/mail';

// Get the base URL for email links
function getBaseUrl(): string {
  // Always use production domain for emails since the app is deployed
  // This ensures users always get links to the secure production site
  return 'https://trasor.io';
}

// Initialize SendGrid with API key
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
  console.log('[SendGrid] Initialized with API key');
} else {
  console.warn('[SendGrid] API key not found in environment variables');
}

interface WelcomeEmailData {
  email: string;
  apiKey: string;
  magicLoginLink: string;
}

interface RegisterWelcomeEmailData {
  email: string;
  fullName: string;
}

interface PasswordResetEmailData {
  email: string;
  fullName: string;
  resetToken: string;
}

export async function sendRegisterWelcomeEmail(data: RegisterWelcomeEmailData): Promise<void> {
  const { email, fullName } = data;

  // Production email sending
  if (!SENDGRID_API_KEY) {
    console.error('[SendGrid] API key not configured - cannot send email');
    throw new Error('Email service not configured');
  }

  const baseUrl = getBaseUrl();

  const msg = {
    to: email,
    from: 'hello@trasor.io',
    subject: 'Welcome to Trasor.io!',
    text: `Hi ${fullName},

Welcome to Trasor.io! Your account has been successfully created.

You can now access your dashboard and start building trust into your AI workflows:
https://trasor.io/dashboard

Get started with our resources:
- Quick Start Guide: https://trasor.io/quick-start
- API Documentation: https://trasor.io/api-docs
- SDK Documentation: https://trasor.io/sdk

Your API key is available in your dashboard settings. You can generate or regenerate it at any time.

Need help? Contact us at support@trasor.io

Best regards,
The Trasor.io Team`,
    html: `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #22c55e;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 20px 0;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 14px;
            color: #666;
        }
        h1 {
            color: #22c55e;
            margin-bottom: 10px;
        }
        .links {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 5px;
            margin: 20px 0;
        }
        .links a {
            color: #22c55e;
            text-decoration: none;
            display: block;
            margin: 10px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Welcome to Trasor.io!</h1>
        </div>
        
        <p>Hi ${fullName},</p>
        
        <p>Your account has been successfully created! You're now ready to start building trust into your AI workflows.</p>
        
        <div style="text-align: center;">
            <a href="https://trasor.io/dashboard" class="button">Access Your Dashboard</a>
        </div>
        
        <p>Your API key is available in your dashboard settings. You can generate or regenerate it at any time.</p>
        
        <div class="links">
            <strong>Get started with our resources:</strong>
            <a href="https://trasor.io/quick-start">✨ Quick Start Guide</a>
            <a href="https://trasor.io/api-docs">📚 API Documentation</a>
            <a href="https://trasor.io/sdk">🔧 SDK Documentation</a>
        </div>
        
        <div class="footer">
            <p>Need help? Contact us at <a href="mailto:support@trasor.io">support@trasor.io</a></p>
            <p>&copy; 2025 Trasor.io. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`
  };

  try {
    await sgMail.send(msg);
    console.log(`[Email] Welcome email sent successfully to ${email}`);
  } catch (error) {
    console.error('[Email] SendGrid error:', error);
    throw error;
  }
}

export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<void> {
  const { email, apiKey, magicLoginLink } = data;

  // Production email sending
  if (!SENDGRID_API_KEY) {
    console.error('[SendGrid] API key not configured - cannot send email');
    throw new Error('Email service not configured');
  }

  const baseUrl = getBaseUrl();

  const msg = {
    to: email,
    from: 'hello@trasor.io', // Must match authenticated domain/sender ID in SendGrid
    subject: 'Welcome to Trasor.io — Your API key',
    text: `Welcome to Trasor.io!

Your API Key: ${apiKey}

Access Your Dashboard:
${magicLoginLink}

This secure link will log you in automatically and expires in 24 hours.

Get started with Trasor.io:
- Dashboard: ${baseUrl}/dashboard
- SDK Documentation: ${baseUrl}/sdk
- API Documentation: ${baseUrl}/api-docs

Quick Start Example:

Python:
from trasor import TrasorClient

client = TrasorClient(api_key="${apiKey}")
client.log_event(
    agent_name="my-agent",
    action="process_request",
    status="success"
)

Node.js:
const { TrasorClient } = require('@trasor/sdk');

const client = new TrasorClient('${apiKey}');
await client.logEvent({
    agentName: 'my-agent',
    action: 'process_request',
    status: 'success'
});

Need help? Reply to this email or visit our documentation.

Best regards,
The Trasor.io Team`,
    html: `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Trasor.io</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .logo-section { text-align: center; padding: 20px 0; background: white; }
        .logo-section img { max-height: 60px; width: auto; }
        .header { background: white; padding: 30px; text-align: center; border-bottom: 3px solid #667eea; }
        .header h1 { color: #222 !important; margin: 0; font-size: 28px; }
        .header p { color: #555 !important; margin: 10px 0 0 0; font-size: 18px; }
        .content { background: #f7f7f7; padding: 30px; }
        .content > p:first-child { color: #222; font-size: 16px; margin-top: 0; }
        .api-key-box { background: #fff; border: 2px solid #667eea; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .api-key { font-family: monospace; font-size: 14px; color: #667eea; word-break: break-all; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 10px; }
        .button:hover { background: #5a67d8; }
        .code-block { background: #2d2d2d; color: #f8f8f2; padding: 15px; border-radius: 5px; margin: 15px 0; overflow-x: auto; }
        .code-block code { font-family: 'Consolas', 'Monaco', monospace; font-size: 13px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
        h3 { color: #222; }
        h4 { color: #333; }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo-section">
            <div style="font-family: Arial, sans-serif; font-size: 36px; font-weight: bold; color: #667eea; letter-spacing: -1px;">
                <span style="color: #667eea;">Trasor</span><span style="color: #764ba2;">.io</span>
            </div>
        </div>
        
        <div class="header">
            <h1>Welcome to Trasor.io</h1>
            <p>Thanks for signing up for early access!</p>
        </div>
        
        <div class="content">
            <p>Your early access to Trasor.io is ready! Build trust into your AI agent workflows with our comprehensive audit logging platform.</p>
            
            <div class="api-key-box">
                <h3 style="margin-top: 0;">Your API Key</h3>
                <p class="api-key">${apiKey}</p>
                <p style="font-size: 14px; color: #666; margin-bottom: 0;">Keep this key secure and don't share it publicly</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="${magicLoginLink}" class="button" style="background: #3B82F6; color: white !important; padding: 12px 30px; font-size: 16px;">Access Your Dashboard</a>
            </div>
            
            <p style="text-align: center; font-size: 14px; color: #666; margin: 10px 0;">This secure link will log you in automatically and expires in 24 hours.</p>
            
            <div style="text-align: center; margin: 20px 0;">
                <a href="${baseUrl}/api-docs" class="button">API Docs</a>
                <a href="${baseUrl}/sdk" class="button">SDKs</a>
            </div>
            
            <h3>Quick Start</h3>
            <p>Get started in minutes with our SDKs:</p>
            
            <h4>Python</h4>
            <div class="code-block">
                <code>from trasor import TrasorClient<br><br>client = TrasorClient(api_key="${apiKey}")<br>client.log_event(<br>&nbsp;&nbsp;&nbsp;&nbsp;agent_name="my-agent",<br>&nbsp;&nbsp;&nbsp;&nbsp;action="process_request",<br>&nbsp;&nbsp;&nbsp;&nbsp;status="success"<br>)</code>
            </div>
            
            <h4>Node.js</h4>
            <div class="code-block">
                <code>const { TrasorClient } = require('@trasor/sdk');<br><br>const client = new TrasorClient('${apiKey}');<br>await client.logEvent({<br>&nbsp;&nbsp;&nbsp;&nbsp;agentName: 'my-agent',<br>&nbsp;&nbsp;&nbsp;&nbsp;action: 'process_request',<br>&nbsp;&nbsp;&nbsp;&nbsp;status: 'success'<br>});</code>
            </div>
            
            <h3>Resources</h3>
            <ul>
                <li><a href="${baseUrl}/api-docs">API Documentation</a></li>
                <li><a href="${baseUrl}/sdk">SDK Reference</a></li>
                <li><a href="${baseUrl}/dashboard">Dashboard</a></li>
            </ul>
        </div>
        
        <div class="footer">
            <p>If you have questions, contact <a href="mailto:support@trasor.io">support@trasor.io</a></p>
            <p>&copy; 2025 Trasor.io. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`,
  };

  try {
    await sgMail.send(msg);
    console.log(`[Email] Welcome email sent successfully to ${email}`);
  } catch (error) {
    console.error('[Email] Error sending welcome email:', error);
    // Don't throw - we don't want to block the signup flow
  }
}

export async function sendPasswordResetEmail(data: PasswordResetEmailData): Promise<void> {
  const { email, fullName, resetToken } = data;

  // Production email sending
  if (!SENDGRID_API_KEY) {
    console.error('[SendGrid] API key not configured - cannot send email');
    throw new Error('Email service not configured');
  }

  const baseUrl = getBaseUrl();
  const resetLink = `${baseUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

  const msg = {
    to: email,
    from: 'hello@trasor.io',
    subject: 'Reset your Trasor.io password',
    text: `Hi ${fullName},

You requested to reset your password for your Trasor.io account.

Click the link below to create a new password:
${resetLink}

This link will expire in 45 minutes for security reasons.

If you didn't request this password reset, you can safely ignore this email. Your password will remain unchanged.

Need help? Contact us at support@trasor.io

Best regards,
The Trasor.io Team`,
    html: `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #3b82f6;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 20px 0;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 14px;
            color: #666;
        }
        h1 {
            color: #3b82f6;
            margin-bottom: 10px;
        }
        .warning {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            color: #dc2626;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            font-size: 14px;
        }
        .expiry {
            background-color: #fffbeb;
            border: 1px solid #fed7aa;
            color: #d97706;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Password Reset Request</h1>
        </div>
        
        <p>Hi ${fullName},</p>
        
        <p>You requested to reset your password for your Trasor.io account.</p>
        
        <div style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Your Password</a>
        </div>
        
        <div class="expiry">
            <strong>⏰ Important:</strong> This link will expire in 45 minutes for security reasons.
        </div>
        
        <div class="warning">
            <strong>🔒 Security Notice:</strong> If you didn't request this password reset, you can safely ignore this email. Your password will remain unchanged.
        </div>
        
        <div class="footer">
            <p>Need help? Contact us at <a href="mailto:support@trasor.io">support@trasor.io</a></p>
            <p>&copy; 2025 Trasor.io. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`
  };

  try {
    await sgMail.send(msg);
    console.log(`[Email] Password reset email sent successfully to ${email}`);
  } catch (error) {
    console.error('[Email] SendGrid error:', error);
    throw error;
  }
}