const fs = require('node:fs');
const dotenv = require('../backend/node_modules/dotenv');
const { resolveMongoUri } = require('../backend/services/databaseConfig');

try {
  const output = process.argv[2] === '--write'
    ? process.argv[3]
    : null;

  if (process.argv[2] === '--write' && !output) {
    throw new Error('Output environment file path is required.');
  }

  const source = !output && process.argv[2]
    ? fs.readFileSync(process.argv[2], 'utf8')
    : process.env.BACKEND_ENV;

  if (!source?.trim()) {
    throw new Error('BACKEND_ENV must contain the complete backend .env file.');
  }

  const env = dotenv.parse(source);

  // Cloudinary GitHub Secrets
  const cloudinaryKeys = [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET'
  ];

  for (const key of cloudinaryKeys) {
    if (process.env[key]?.trim()) {
      env[key] = process.env[key].trim();
    }
  }

  // SMS GitHub Secrets
  const smsKeys = [
    'SMS_API_URL',
    'SMS_USERNAME',
    'SMS_PASSWORD',
    'SMS_API_KEY',
    'SMS_SENDER_ID',
    'SMS_TEMPLATE_ID',
    'SMS_PE_ID',
    'SMS_APP_HASH',
    'SMS_MESSAGE_TEMPLATE'
  ];

  const requireSmsSecrets =
    process.env.REQUIRE_SMS_SECRETS === 'true';

  const smsOverrideKeys = requireSmsSecrets ? smsKeys : [];

  for (const key of smsOverrideKeys) {
    const value = process.env[key] || '';

    if (!value.trim() || /^your_/i.test(value.trim())) {
         if (key === 'SMS_API_KEY' || key === 'SMS_PASSWORD') {
         env[key] = '';
         continue;
        }

      throw new Error(`GitHub SMS secret ${key} is missing or invalid.`);
    }

    if (/[\r\n\0]/.test(value) ||
        value.endsWith('\\') ||
        /\\'/.test(value)) {
      throw new Error(`SMS secret ${key} requires safe env-file encoding.`);
    }

    if (/[\r\n]/.test(env[key] || '')) {
      throw new Error(`Existing ${key} must be a single-line value.`);
    }

    env[key] = value;
  }

  const hasCloudinaryConfig =
    cloudinaryKeys.some(key => env[key]?.trim());

  const cloudinaryConfigured = cloudinaryKeys.every(
    key => env[key]?.trim() && !/^your_/i.test(env[key].trim())
  );

  if (hasCloudinaryConfig && !cloudinaryConfigured) {
    throw new Error('Cloudinary configuration is incomplete.');
  }

  if (
    process.env.REQUIRE_CLOUDINARY === 'true' &&
    !cloudinaryConfigured
  ) {
    throw new Error('Cloudinary credentials are required.');
  }

  if (process.env.ATLAS_MONGODB_URI?.trim()) {
    env.MONGODB_URI = process.env.ATLAS_MONGODB_URI;
  }

  const uri = resolveMongoUri(env);

  if (!env.JWT_SECRET?.trim()) {
    throw new Error('JWT_SECRET is missing from BACKEND_ENV.');
  }

  const smsCredentials = [
    env.SMS_USERNAME,
    env.SMS_PASSWORD || env.SMS_API_KEY,
    env.SMS_SENDER_ID,
    env.SMS_TEMPLATE_ID
  ];

  if (!smsCredentials.every(
    value => value?.trim() && !/^your_/i.test(value.trim())
  )) {
    throw new Error('SMS configuration is incomplete.');
  }

  let smsEndpoint;

  try {
    smsEndpoint = new URL(env.SMS_API_URL);
  } catch {}

  if (
    !smsEndpoint ||
    !['http:', 'https:'].includes(smsEndpoint.protocol) ||
    /\.example$/i.test(smsEndpoint.hostname)
  ) {
    throw new Error('Invalid SMS API URL.');
  }

  if (requireSmsSecrets && smsEndpoint.protocol !== 'https:') {
    throw new Error('Production SMS API must use HTTPS.');
  }

  if (output) {
    const replacedKeys = [
      ...(cloudinaryConfigured ? cloudinaryKeys : []),
      ...smsOverrideKeys
    ];

    const outputSource = source
      .split(/\r?\n/)
      .filter(line => !replacedKeys.some(
        key => new RegExp(
          `^\\s*(?:export\\s+)?${key}\\s*[:=]`
        ).test(line)
      ))
      .join('\n')
      .trimEnd();

    const cloudinaryEnv = cloudinaryConfigured
      ? cloudinaryKeys.map(
          key => `${key}='${env[key].replace(/'/g, '%27')}'`
        ).join('\n')
      : '';

    const smsEnv = smsOverrideKeys.map(
      key => `${key}='${env[key].replace(/'/g, "\\'")}'`
    ).join('\n');

    const finalEnv = [
      outputSource,
      cloudinaryEnv,
      smsEnv,
      `MONGODB_URI='${uri.replace(/'/g, '%27')}'`,
      'PORT=2001'
    ].filter(Boolean).join('\n') + '\n';

    fs.writeFileSync(output, finalEnv, {
      mode: 0o600
    });
  }

  console.log('Backend environment validated successfully.');
  console.log(
    requireSmsSecrets
      ? 'SMS GitHub Secrets verified successfully.'
      : 'Existing SMS configuration verified successfully.'
  );
  console.log('Secret values are hidden.');

} catch (error) {
  console.error(
    `Backend environment validation failed: ${error.message}`
  );
  process.exitCode = 1;
}