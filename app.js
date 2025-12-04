const express = require('express');
const app = express();
const path = require('path');
const http = require('http');
const socketio = require('socket.io');

const server = http.createServer(app);

const io = socketio(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// ---------- VIEW ENGINE + STATIC ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views')); // ensure views folder set
app.use(express.static(path.join(__dirname, 'public')));

// ---------- DEMO COMMANDO DATA (for dashboard) ----------
const commandos = [
    {
        code: "SK",
        name: "Sgt. R. Khan",
        rank: "Sergeant • A-1021",
        status: "Active",
        lat: 33.64878,
        lng: 73.04887,
        speed: 6.1,
        heading: 38
    },
    {
        code: "CS",
        name: "Cpl. M. Silva",
        rank: "Corporal • B-2045",
        status: "Idle",
        lat: 33.68908,
        lng: 73.64518,
        speed: 0.0,
        heading: 85
    }
    // aur bhi add kar sakte ho
];

// ---------- SOCKET.IO : LIVE LOCATION ----------
io.on('connection', function (socket) {

    // client se live location aayegi
    socket.on("send-location", function (data) {
        // sab clients ko broadcast
        io.emit("receive-location", { id: socket.id, ...data });
    });

    socket.on("disconnect", function () {
        io.emit("user-disconnected", socket.id);
    });
});

// ---------- ROUTES ----------

// existing live map page
app.get('/', (req, res) => {
    res.render('index');   // index.ejs
});

// NEW: NSG Commander Dashboard page
app.get('/dashboard', (req, res) => {
    const total = commandos.length;
    const active = commandos.filter(c => c.status === 'Active').length;
    const alerts24h = 2;      // demo value
    const avgSpeed = 3.6;     // demo value

    res.render('dashboard', {
        commandos,
        total,
        active,
        alerts24h,
        avgSpeed
    });
});

// ---------- SERVER START ----------
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log('Server running on port ' + PORT);
});



// Soldiers Page – saare soldiers list ke form me
app.get('/soldiers', (req, res) => {
    res.render('soldiers', { soldiers: commandos });
});
