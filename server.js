// 통신에 필요한 부품들 불러오기
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// 유저가 접속하면 index.html 파일을 보여줌
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// 누군가 웹사이트에 들어왔을 때 (소켓 연결)
io.on('connection', (socket) => {
    console.log('유저 접속함 ID:', socket.id);

    // 1. 방 입장하기 로직
    socket.on('joinRoom', (roomCode) => {
        socket.join(roomCode); // 해당 코드로 된 방에 유저를 집어넣음
        console.log(`유저가 방[${roomCode}]에 입장함`);
        
        // 그 방에 있는 모두에게 메시지 쏘기
        io.to(roomCode).emit('systemMsg', `누군가 방에 들어왔습니다!`);
    });

    // 2. 숫자 올리기 로직
    socket.on('increaseNumber', (data) => {
        // data 안에는 어느 방(room)인지, 바뀐 숫자(number)가 뭔지 들어있음
        // 그 방에 있는 '모든 사람'의 화면에 바뀐 숫자를 뿌려줌
        io.to(data.room).emit('updateNumber', data.number);
    });

    // 유저가 창을 닫았을 때
    socket.on('disconnect', () => {
        console.log('유저 나감');
    });
});

// 서버 켜기 (포트 3000번)
server.listen(3000, () => {
    console.log('서버 열림! 브라우저에서 http://localhost:3000 으로 접속해.');
});