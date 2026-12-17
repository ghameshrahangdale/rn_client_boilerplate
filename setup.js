const fs = require('fs');
const path = require('path');
const readline = require('readline');

const PACKAGE_REGEX = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = question => new Promise(resolve => rl.question(question, resolve));

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const replaceInFile = (filePath, replacements) => {
  if (!fs.existsSync(filePath)) {
    return;
  }
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [pattern, replacement] of replacements) {
    content = content.replace(pattern, replacement);
  }
  fs.writeFileSync(filePath, content, 'utf8');
};

const walkFiles = (dir, extensions, callback) => {
  if (!fs.existsSync(dir)) {
    return;
  }
  for (const entry of fs.readdirSync(dir)) {
    if (entry === 'build' || entry === '.gradle' || entry === 'Pods') {
      continue;
    }
    const fullPath = path.join(dir, entry);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkFiles(fullPath, extensions, callback);
    } else if (extensions.some(ext => fullPath.endsWith(ext))) {
      callback(fullPath);
    }
  }
};

const removeEmptyParents = (dir, stopAt) => {
  let current = dir;
  while (current !== stopAt && fs.existsSync(current)) {
    const entries = fs.readdirSync(current);
    if (entries.length > 0) {
      break;
    }
    fs.rmdirSync(current);
    current = path.dirname(current);
  }
};

(async () => {
  try {
    const rawDisplayName = (
      await ask('App display name (e.g. My Client App): ')
    ).trim();
    const rawPackageName = (
      await ask('Bundle / Package ID (e.g. com.client.myapp): ')
    ).trim();

    rl.close();

    if (!rawDisplayName) {
      throw new Error('App display name cannot be empty.');
    }

    if (!PACKAGE_REGEX.test(rawPackageName)) {
      throw new Error(
        'Invalid package/bundle ID. Use lowercase reverse-DNS format like com.company.appname.',
      );
    }

    const slugName = rawDisplayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    if (!slugName) {
      throw new Error(
        'App display name must contain at least one alphanumeric character.',
      );
    }

    // 1. Read existing app.json dynamically so re-running setup is idempotent
    const appJsonPath = path.join(__dirname, 'app.json');
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
    const previousPackage = appJson.package || 'com.rnignite';
    const previousDisplayName = appJson.displayName || 'rnignite';

    appJson.displayName = rawDisplayName;
    appJson.package = rawPackageName;
    fs.writeFileSync(appJsonPath, `${JSON.stringify(appJson, null, 2)}\n`);
    console.log('Updated app.json');

    // 2. Update package.json project slug (keep RN component registration name synced if needed)
    const packageJsonPath = path.join(__dirname, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    packageJson.name = slugName.replace(/_/g, '-');
    fs.writeFileSync(
      packageJsonPath,
      `${JSON.stringify(packageJson, null, 2)}\n`,
    );
    console.log('Updated package.json name');

    // 3. Move Android Kotlin/Java source directory if package changed
    const androidJavaRoot = path.join(
      __dirname,
      'android/app/src/main/java',
    );
    const oldPackageDir = path.join(
      androidJavaRoot,
      previousPackage.replace(/\./g, '/'),
    );
    const newPackageDir = path.join(
      androidJavaRoot,
      rawPackageName.replace(/\./g, '/'),
    );

    if (oldPackageDir !== newPackageDir && fs.existsSync(oldPackageDir)) {
      fs.mkdirSync(newPackageDir, { recursive: true });
      for (const file of fs.readdirSync(oldPackageDir)) {
        fs.renameSync(
          path.join(oldPackageDir, file),
          path.join(newPackageDir, file),
        );
      }
      removeEmptyParents(oldPackageDir, androidJavaRoot);
      console.log('Moved Android source directory');
    }

    // 4. Update Android package references & app_name string
    const pkgRegex = new RegExp(escapeRegex(previousPackage), 'g');
    walkFiles(
      path.join(__dirname, 'android'),
      ['.java', '.kt', '.xml', '.gradle'],
      filePath => {
        replaceInFile(filePath, [[pkgRegex, rawPackageName]]);
      },
    );

    const stringsXmlPath = path.join(
      __dirname,
      'android/app/src/main/res/values/strings.xml',
    );
    replaceInFile(stringsXmlPath, [
      [
        /<string name="app_name">.*<\/string>/,
        `<string name="app_name">${rawDisplayName}</string>`,
      ],
    ]);
    console.log('Updated Android native configuration');

    // 5. Update iOS bundle identifier and CFBundleDisplayName
    const pbxprojPath = path.join(
      __dirname,
      'ios/rnignite.xcodeproj/project.pbxproj',
    );
    replaceInFile(pbxprojPath, [
      [
        /PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g,
        `PRODUCT_BUNDLE_IDENTIFIER = ${rawPackageName};`,
      ],
    ]);

    const infoPlistPath = path.join(__dirname, 'ios/rnignite/Info.plist');
    replaceInFile(infoPlistPath, [
      [
        /(<key>CFBundleDisplayName<\/key>\s*<string>)[^<]*(<\/string>)/,
        `$1${rawDisplayName}$2`,
      ],
    ]);
    console.log('Updated iOS native configuration');

    // 6. Update JS branding configs
    const brandTargets = [
      path.join(__dirname, 'src/config/about.config.ts'),
      path.join(__dirname, 'src/config/contact.config.ts'),
    ];
    for (const target of brandTargets) {
      replaceInFile(target, [
        [
          new RegExp(`brandName:\\s*['"]${escapeRegex(previousDisplayName)}['"]`),
          `brandName: '${rawDisplayName.replace(/'/g, "\\'")}'`,
        ],
        [/brandName:\s*['"]RNIgnite['"]/, `brandName: '${rawDisplayName.replace(/'/g, "\\'")}'`],
      ]);
    }

    console.log('Setup complete. Rebuild Android/iOS native apps to apply changes.');
  } catch (error) {
    rl.close();
    console.error(`Setup failed: ${error.message}`);
    process.exit(1);
  }
})();
