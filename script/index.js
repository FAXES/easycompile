var fs = require('fs'), path = require('path'), readline = require('readline'), bytenode = require('bytenode'), cfg = require('./config');
var rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function Log(m, o) {
  o = o || {};
  var p = '';
  if (o.bold) p += '\x1b[1m';
  if (o.color) p += `\x1b[${o.color}m`;
  if (o.title) p += `[${o.title}]: \x1b[0m`;
  console.log(`${p}${m}\x1b[0m`);
};
function Prompt(msg) {
  console.clear();
  rl.question(`${msg}\n`, function (i) {
    var dirs = cfg.Projects[i] || i.split(',').map(function (d) { return d.trim(); });
    Compile(dirs);
  });
};
function Repeat(total) {
  setTimeout(function () {
    Log(`✔ Compiled ${total} files.`, { color: 32 });
    rl.question('Would you like to run again [Y/N]\n', function (r) {
      if (!/y/i.test(r)) return Log('Thank you for using.', { color: 32 }), process.exit(0);
      Prompt('Provide the directory you would like to compile. Or provide the type of project.');
    });
  }, 1000);
};
function Process(dir, file, t) {
  if (!file.endsWith('.js') || cfg.DontCompile.includes(file.split('.')[0])) return Promise.resolve(0);
  var full = path.join(__dirname, dir, file);
  return fs.promises.readFile(full, 'utf-8').then(function (data) {
    return fs.promises.writeFile(path.join(__dirname, 'backups', `${file.split('.')[0]}-${t}.js`), data);
  }).then(function () {
    bytenode.compileFile({
      filename: `./${dir}/${file}`,
      output: `./${dir}/${file.split('.')[0]}${cfg.FileExtension}`
    });
    return fs.promises.unlink(full);
  }).then(function () {
    return 1;
  });
};
function Compile(dirs) {
  var t = Date.now(), total = 0, jobs = [], compiled = [];
  dirs.forEach(function (dir) {
    if (!fs.existsSync(dir)) return Log(`Directory ${dir} does not exist.`, { color: 31, bold: true, title: 'ERROR' });
    jobs.push(fs.promises.readdir(dir).then(function (files) {
      return Promise.all(files.map(function (file) {
        return Process(dir, file, t).then(function (c) {
          total += c;
          if (c) compiled.push(`${dir}${file}`);
        });
      }));
    }));
  });
  Log('Creating backups...', { color: 34, title: 'BACKUP' });
  Promise.all(jobs).then(function () {
    Log(`These files have been compiled:`, { title: 'COMPILED', color: 32, bold: true });
    compiled.forEach(function (f) {
      Log(` - ${f}`, { color: 32 });
    });
    Repeat(total);
  });
};

Prompt('Provide the directory you would like to compile. Or provide the type of project.');