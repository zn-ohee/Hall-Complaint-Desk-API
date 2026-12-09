const express = require('express');
const systemRoutes = require('./routes/system.routes');
const complaintsRoutes = require('./routes/complaints.routes');
const statsRoutes = require('./routes/stats.routes');
const jsonErrorHandler = require('./middleware/jsonErrorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(jsonErrorHandler);

app.use('/', systemRoutes);
app.use('/complaints', complaintsRoutes);
app.use('/stats', statsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;