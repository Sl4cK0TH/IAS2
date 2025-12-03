require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
    let requestedUrl = req.url;
    if (requestedUrl === '/') {
        requestedUrl = '/index.html';
    }

    // Special handling for script.js to inject environment variables
    if (requestedUrl === '/scripts/script.js') {
        const scriptPath = path.join(__dirname, '..', 'public', 'scripts', 'script.js');
        fs.readFile(scriptPath, 'utf8', (err, content) => {
            if (err) {
                res.writeHead(500);
                res.end('Error reading script file.');
                return;
            }
            const processedContent = content
                .replace('__SUPABASE_URL__', process.env.SUPABASE_URL)
                .replace('__SUPABASE_KEY__', process.env.SUPABASE_KEY);

            res.writeHead(200, { 'Content-Type': 'text/javascript' });
            res.end(processedContent);
        });
        return; // Stop further execution
    }

    const filePath = path.join(__dirname, '..', 'public', requestedUrl);
    const extname = path.extname(filePath);
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code == 'ENOENT') {
                fs.readFile(path.join(__dirname, '..', 'public', '404.html'), (err, content404) => {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end(content404 || '404 Not Found', 'utf-8');
                });
            } else {
                res.writeHead(500);
                res.end('Sorry, check with the site admin for error: ' + error.code + ' ..\n');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
