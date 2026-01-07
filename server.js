// 引入所需依赖
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

// 核心配置（根路径访问，无学号）
const PORT = process.env.PORT || 3000;

// 创建 Express 应用实例
const app = express();

// 中间件配置
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 数据库配置
const db = new sqlite3.Database('treehole.db', (err) => {
    if (err) {
        console.error('数据库连接失败：', err.message);
    } else {
        console.log('✅ 数据库连接成功');
        // 创建 messages 表（无昵称、含点赞字段）
        db.run(`CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            time TEXT NOT NULL,
            likes INTEGER DEFAULT 0
        )`, (createErr) => {
            if (createErr) {
                console.error('创建数据表失败：', createErr.message);
            } else {
                console.log('✅ 数据表初始化完成（含点赞字段）');
            }
        });
    }
});

// 静态资源托管（仅托管public文件夹，前端代码全部在此）
app.use(express.static(path.join(__dirname, 'public')));

// 首页路由：根路径返回前端页面
app.get('/', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } catch (err) {
        res.status(500).send('首页加载失败：' + err.message);
    }
});

// API：获取所有留言
app.get('/api/messages', (req, res) => {
    db.all('SELECT * FROM messages ORDER BY id DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ success: false, message: '获取留言失败：' + err.message });
        } else {
            res.json(rows);
        }
    });
});

// API：提交新留言
app.post('/api/messages', (req, res) => {
    const { content } = req.body;
    // 后端校验：内容不能为空
    if (!content || content.trim() === '') {
        return res.status(400).json({ success: false, message: '留言内容不能为空' });
    }
    // 本地化时间格式
    const time = new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    // 插入数据库
    db.run(
        'INSERT INTO messages (content, time) VALUES (?, ?)',
        [content.trim(), time],
        (err) => {
            if (err) {
                res.status(500).json({ success: false, message: '提交留言失败：' + err.message });
            } else {
                res.json({ success: true, message: '留言提交成功' });
            }
        }
    );
});

// API：点赞功能
app.post('/api/like', (req, res) => {
    const { id } = req.body;
    // 校验 ID 是否有效
    if (!id || isNaN(id)) {
        return res.status(400).json({ success: false, message: '无效的留言ID' });
    }
    // 点赞数 +1
    db.run(
        'UPDATE messages SET likes = likes + 1 WHERE id = ?',
        [id],
        (err) => {
            if (err) {
                res.status(500).json({ success: false, message: '点赞失败：' + err.message });
            } else {
                res.json({ success: true, message: '点赞成功' });
            }
        }
    );
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`====================================`);
    console.log(`✅ 服务已启动，访问地址：`);
    console.log(`本地：http://localhost:${PORT}`);
    console.log(`====================================`);
});

// 优雅关闭数据库连接
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('数据库关闭失败：', err.message);
        } else {
            console.log('✅ 数据库连接已关闭');
        }
        process.exit(0);
    });
});