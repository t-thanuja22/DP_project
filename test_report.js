const http = require('http');

const data = JSON.stringify({
    name: "John Doe",
    location: "Central Park",
    time: "2024-04-14T12:00",
    description: "There was a brutal attack in the park. I need help, I am very afraid."
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/submit-report',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('Response:', body);
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end();
