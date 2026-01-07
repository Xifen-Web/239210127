// 页面加载时自动获取所有留言记录
window.onload = function() {
    loadAllMessages();
};

// 核心功能1：加载所有留言记录
function loadAllMessages() {
    fetch('/api/messages')
        .then(response => response.json())
        .then(messages => {
            const messageList = document.getElementById("messageList");
            messageList.innerHTML = "";
            
            // 遍历留言生成卡片
            messages.forEach(msg => {
                const messageCard = document.createElement("div");
                messageCard.className = "message-card";
                messageCard.innerHTML = `
                    <div class="msg-content">${msg.content}</div>
                    <div class="msg-footer">
                        <span class="msg-time">${msg.time}</span>
                        <!-- 点赞按钮 -->
                        <button class="like-btn" onclick="likeMsg(${msg.id})">
                            👍 <span id="like-count-${msg.id}">${msg.likes}</span>
                        </button>
                    </div>
                `;
                messageList.appendChild(messageCard);
            });
        })
        .catch(err => {
            alert("加载留言失败：" + err.message);
        });
}

// 核心功能2：点赞功能（无刷新更新）
function likeMsg(msgId) {
    fetch('/api/like', {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ id: msgId })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // 前端更新点赞数
            const likeSpan = document.getElementById(`like-count-${msgId}`);
            likeSpan.innerText = parseInt(likeSpan.innerText) + 1;
        } else {
            alert("点赞失败：" + data.message);
        }
    })
    .catch(err => {
        alert("点赞请求失败：" + err.message);
    });
}

// 提交留言（仅校验内容是否为空）
function submitMessage() {
    const content = document.getElementById("content").value.trim();

    // 校验：内容不能为空
    if (!content) {
        alert("留言内容不能为空！");
        return;
    }

    // 发送提交请求
    fetch('/api/messages', {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ content })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // 清空输入框，重新加载留言列表
            document.getElementById("content").value = "";
            loadAllMessages();
        } else {
            alert("提交失败：" + data.message);
        }
    })
    .catch(err => {
        alert("提交请求失败：" + err.message);
    });
}