const nodemailer = require('nodemailer');
const { google } = require('googleapis');

const WEBSITE_NAME = process.env.WEBSITE_NAME || 'Foody';
const PRODUCTION_CLIENT_URL = 'https://foody-45np.vercel.app';
const LOCAL_CLIENT_URL = 'http://localhost:5173';

function getEmailClientUrl() {
  const raw = (process.env.CLIENT_URL || '').trim();
  const candidates = raw
    .split(',')
    .map((u) => u.trim().replace(/\/+$/, ''))
    .filter((u) => /^https?:\/\//i.test(u));

  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  if (isProd) {
    const nonLocalProd = candidates.find(
      (u) => !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(u)
    );
    return nonLocalProd || PRODUCTION_CLIENT_URL;
  }

  return candidates[0] || LOCAL_CLIENT_URL;
}

function getEmailCredentials() {
  return {
    emailUser: process.env.EMAIL_USER ? process.env.EMAIL_USER.trim() : '',
    clientId: process.env.CLIENT_ID ? process.env.CLIENT_ID.trim() : '',
    clientSecret: process.env.CLIENT_SECRET ? process.env.CLIENT_SECRET.trim() : '',
    refreshToken: process.env.REFRESH_TOKEN ? process.env.REFRESH_TOKEN.trim() : '',
    smtpHost: process.env.SMTP_HOST ? process.env.SMTP_HOST.trim() : '',
    smtpPort: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
    smtpPass: process.env.SMTP_PASS ? process.env.SMTP_PASS.trim() : ''
  };
}

function isOAuthConfigured(creds = getEmailCredentials()) {
  return Boolean(creds.emailUser && creds.clientId && creds.clientSecret && creds.refreshToken);
}

function isSmtpPasswordConfigured(creds = getEmailCredentials()) {
  return Boolean(creds.emailUser && creds.smtpHost && creds.smtpPass);
}

function isEmailConfigured() {
  const creds = getEmailCredentials();
  return isOAuthConfigured(creds) || isSmtpPasswordConfigured(creds);
}

async function createTransporter() {
  const creds = getEmailCredentials();

  if (isOAuthConfigured(creds)) {
    const oauth2Client = new google.auth.OAuth2(
      creds.clientId,
      creds.clientSecret,
      'https://developers.google.com/oauthplayground'
    );
    oauth2Client.setCredentials({ refresh_token: creds.refreshToken });

    const tokenResponse = await oauth2Client.getAccessToken();
    const accessToken = typeof tokenResponse === 'string' ? tokenResponse : tokenResponse?.token;

    if (!accessToken) {
      throw new Error('Unable to acquire Gmail OAuth2 access token');
    }

    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: creds.emailUser,
        clientId: creds.clientId,
        clientSecret: creds.clientSecret,
        refreshToken: creds.refreshToken,
        accessToken
      }
    });
  }

  if (isSmtpPasswordConfigured(creds)) {
    return nodemailer.createTransport({
      host: creds.smtpHost,
      port: creds.smtpPort,
      secure: creds.smtpPort === 465,
      auth: {
        user: creds.emailUser,
        pass: creds.smtpPass
      }
    });
  }

  throw new Error('Email credentials are not configured in environment variables');
}

function getMailerConfigStatus() {
  const creds = getEmailCredentials();
  return {
    configured: isEmailConfigured(),
    mode: isOAuthConfigured(creds)
      ? 'gmail-oauth2'
      : isSmtpPasswordConfigured(creds)
      ? 'smtp'
      : 'unconfigured',
    sender: creds.emailUser || null,
    websiteName: WEBSITE_NAME
  };
}

module.exports = {
  WEBSITE_NAME,
  getEmailClientUrl,
  getEmailCredentials,
  isEmailConfigured,
  createTransporter,
  getMailerConfigStatus
};
