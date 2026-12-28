import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const iosDir = process.env.IOS_DIR
  ? path.resolve(process.env.IOS_DIR)
  : path.join(rootDir, 'ios');

const pkgPath = path.join(rootDir, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const appVersion = String(pkg.version || '2.0.0');
const buildNumber = String(process.env.GITHUB_RUN_NUMBER || '1');
const displayName = '社会学一天速通';

// 1. Configure single-size Xcode 14+ AppIcon (1024x1024 opaque PNG)
const iconSrc = path.join(rootDir, 'resources', 'icon-1024.png');
if (!fs.existsSync(iconSrc)) {
  throw new Error(`Missing 1024x1024 source icon: ${iconSrc}`);
}

const appIconSetDir = path.join(
  iosDir,
  'App',
  'App',
  'Assets.xcassets',
  'AppIcon.appiconset'
);
fs.mkdirSync(appIconSetDir, { recursive: true });
fs.copyFileSync(iconSrc, path.join(appIconSetDir, 'AppIcon-512@2x.png'));

const contentsJson = {
  images: [
    {
      filename: 'AppIcon-512@2x.png',
      idiom: 'universal',
      platform: 'ios',
      size: '1024x1024',
    },
  ],
  info: {
    author: 'xcode',
    version: 1,
  },
};
fs.writeFileSync(
  path.join(appIconSetDir, 'Contents.json'),
  JSON.stringify(contentsJson, null, 2) + '\n',
  'utf8'
);

// 2. Update Info.plist idempotently
const infoPlistPath = path.join(iosDir, 'App', 'App', 'Info.plist');
if (!fs.existsSync(infoPlistPath)) {
  throw new Error(`Missing Info.plist: ${infoPlistPath}`);
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function setPlistKey(xml, key, valueXml) {
  const keyPattern = new RegExp(
    `(<key>${escapeRegExp(key)}</key>\\s*)(<string>[\\s\\S]*?<\\/string>|<true\\s*\\/>|<false\\s*\\/>|<integer>[\\s\\S]*?<\\/integer>|<real>[\\s\\S]*?<\\/real>)`
  );
  if (keyPattern.test(xml)) {
    return xml.replace(keyPattern, `$1${valueXml}`);
  }
  const closingPattern = /(<\/dict>\s*<\/plist>)/;
  if (!closingPattern.test(xml)) {
    throw new Error('Could not find closing </dict></plist> in Info.plist');
  }
  return xml.replace(
    closingPattern,
    `\t<key>${escapeXml(key)}</key>\n\t${valueXml}\n$1`
  );
}

let plist = fs.readFileSync(infoPlistPath, 'utf8');
plist = setPlistKey(plist, 'CFBundleDisplayName', `<string>${escapeXml(displayName)}</string>`);
plist = setPlistKey(plist, 'CFBundleShortVersionString', `<string>${escapeXml(appVersion)}</string>`);
plist = setPlistKey(plist, 'CFBundleVersion', `<string>${escapeXml(buildNumber)}</string>`);
plist = setPlistKey(plist, 'ITSAppUsesNonExemptEncryption', '<false/>');
plist = setPlistKey(plist, 'CFBundleDevelopmentRegion', '<string>zh_CN</string>');

fs.writeFileSync(infoPlistPath, plist, 'utf8');

console.log(
  `Configured iOS project at ${iosDir} (version ${appVersion}, build ${buildNumber}).`
);
