var cfg = require('./config'), exp = require('express'), app = exp(), fs = require("fs"), multer = require('multer'), bytenode = require('bytenode');

function Log(m, o) {
  o = o || {};
  var p = '';
  if (o.bold) p += '\x1b[1m';
  if (o.color) p += `\x1b[${o.color}m`;
  if (o.title) p += `[${o.title}]: \x1b[0m`;
  console.log(`${p}${m}\x1b[0m`);
};

app.use(multer({ storage: multer.memoryStorage() }).any());
app.use(exp.static('public'));
app.use("/files", exp.static("files"));
app.set('view engine', 'ejs');

app.get('/', function (req, res) {
  res.render('index');
});
app.post('/sendform', function (req, res) {
  var time = Date.now();
  fs.writeFileSync(`./files/${time}.temp`, req.body.content);
  bytenode.compileFile({
    filename: `./files/${time}.temp`,
    output: `./files/${req.body.name}${cfg.SiteInformation.Extension}`,
  });
  res.download(`./files/${req.body.name}${cfg.SiteInformation.Extension}`);
  fs.writeFileSync(`./backups/${req.body.name}-${time}.js`, req.body.content);
  setTimeout(function () {
    fs.promises.unlink(`./files/${req.body.name}${cfg.SiteInformation.Extension}`)
  }, 60000);
});
app.get("/viewfiles", function (req, res) {
  fs.promises.readdir("./files").then(function (files) {
    res.render('viewfiles', { files });
  })
});

app.listen(cfg.SiteInformation.ProcessPort, function () {
  Log(`EasyCompile Started - Created by FAXES & Pluto.`, { color: 32, bold: true, title: "EasyCompile" });
});

app.use(function (req, res, next) {
  if (res.status(404)) res.redirect('/')
});