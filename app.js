var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

const apiRouter = require('./api');

var app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(require('cors')())

app.use('/api', apiRouter);


app.use(express.static(path.join(__dirname, 'public')));

app.get('/*', (req, res) => {

  const client = [
    '.js',
    '.css',
    '.ico',
    '.webmanifest',
    '.png'
  ];

  if (client.includes(path.extname(req.path))) {
    res.sendFile(path.join(__dirname, `public/client/browser/${req.path}`));
  } else {
    res.sendFile(path.resolve(__dirname, 'public/client/browser/index.html'))
  }

})

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});


module.exports = app;
