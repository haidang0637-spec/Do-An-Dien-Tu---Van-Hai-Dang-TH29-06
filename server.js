const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const server = express();
const PORT = 3000;

// Middleware cấu hình
server.use(cors());
server.use(express.json());

// Thông tin kết nối SQL Server
// Lưu ý: Cập nhật user, password, server cho phù hợp với hệ thống của bạn
const sqlConfig = {
    user: 'sa',
    password: 'your_password',
    server: 'localhost',
    database: 'ChatAppDB',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// Thiết lập connection pool
let dbPool;
async function initDatabase() {
    try {
        dbPool = await sql.connect(sqlConfig);
        console.log("✅ Kết nối SQL Server thành công!");
    } catch (err) {
        console.error("❌ Không thể kết nối CSDL:", err);
    }
}
initDatabase();

// [GET] Truy vấn toàn bộ tin nhắn
server.get('/api/messages', async (req, res) => {
    try {
        const data = await dbPool.request().query('SELECT * FROM Messages ORDER BY Timestamp ASC');
        const output = data.recordset.map(row => ({
            id: row.MessageId,
            sender: row.Sender,
            content: row.Content,
            timestamp: row.Timestamp,
            edited: row.Edited === 1 || row.Edited === true
        }));
        res.json(output);
    } catch (err) {
        res.status(500).send("Lỗi truy vấn dữ liệu");
    }
});

// [POST] Thêm tin nhắn mới
server.post('/api/messages', async (req, res) => {
    try {
        const { sender, content } = req.body;
        const data = await dbPool.request()
            .input('Sender', sql.NVarChar, sender)
            .input('Content', sql.NVarChar, content)
            .query('INSERT INTO Messages (Sender, Content) OUTPUT INSERTED.* VALUES (@Sender, @Content)');

        const row = data.recordset[0];
        res.json({
            id: row.MessageId,
            sender: row.Sender,
            content: row.Content,
            timestamp: row.Timestamp,
            edited: false
        });
    } catch (err) {
        res.status(500).send("Lỗi thêm tin nhắn");
    }
});

// [PUT] Cập nhật nội dung tin nhắn
server.put('/api/messages/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        await dbPool.request()
            .input('Id', sql.Int, id)
            .input('Content', sql.NVarChar, content)
            .query('UPDATE Messages SET Content = @Content, Edited = 1 WHERE MessageId = @Id');

        res.json({ success: true });
    } catch (err) {
        res.status(500).send("Lỗi cập nhật tin nhắn");
    }
});

// [DELETE] Xóa toàn bộ tin nhắn
server.delete('/api/messages', async (req, res) => {
    try {
        await dbPool.request().query('DELETE FROM Messages');
        res.json({ success: true });
    } catch (err) {
        res.status(500).send("Lỗi xóa dữ liệu");
    }
});

server.listen(PORT, () => {
    console.log(`🚀 API Server hoạt động tại: http://localhost:${PORT}`);
});
