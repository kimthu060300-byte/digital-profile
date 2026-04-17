<?php
// Cho phép CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Telegram Bot Configuration
$TELEGRAM_TOKEN = '8788580773:AAG0DrC5mV7Sp2tmKcMQTaZjrNLrNvwveYI';
$TELEGRAM_CHAT_ID = '5542198336';

// Nhận dữ liệu từ request
$data = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($data['name']) && isset($data['message'])) {
    $name = htmlspecialchars($data['name']);
    $message = htmlspecialchars($data['message']);
    
    $text = "📩 <b>Tin nhắn mới từ Digital Profile</b>\n\n";
    $text .= "👤 <b>Tên:</b> " . $name . "\n";
    $text .= "💬 <b>Lời nhắn:</b> " . $message . "\n\n";
    $text .= "🕐 <b>Thời gian:</b> " . date('d/m/Y H:i:s');
    
    $url = "https://api.telegram.org/bot" . $TELEGRAM_TOKEN . "/sendMessage";
    
    $postData = array(
        'chat_id' => $TELEGRAM_CHAT_ID,
        'text' => $text,
        'parse_mode' => 'HTML'
    );
    
    $options = array(
        'http' => array(
            'method' => 'POST',
            'header' => 'Content-type: application/x-www-form-urlencoded',
            'content' => http_build_query($postData)
        )
    );
    
    $context = stream_context_create($options);
    $result = file_get_contents($url, false, $context);
    
    if ($result === FALSE) {
        echo json_encode(['success' => false, 'error' => 'Không thể gửi tin nhắn']);
    } else {
        echo json_encode(['success' => true, 'message' => 'Tin nhắn đã gửi thành công!']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Dữ liệu không hợp lệ']);
}
?>
