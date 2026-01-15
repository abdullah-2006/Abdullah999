// 1. إعدادات Firebase الخاصة بك (تأكد من الـ API Key)
const firebaseConfig = {
  apiKey: "AIzaSyBIXN4uOwNRlOGZXM-yQsqwN5crPVoEZJs", 
  authDomain: "abdullah999-f5d6a.firebaseapp.com", 
  databaseURL: "https://abdullah999-f5d6a-default-rtdb.firebaseio.com",
  projectId: "abdullah999-f5d6a",
  storageBucket: "abdullah999-f5d6a.appspot.com",
  messagingSenderId: "461195242344",
  appId: "1:461195242344:web:6961f4624cc8e692cd04dd" // الـ ID اللي أعطيتني إياه
};

// تشغيل Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

// إعداد أداة التحقق (Recaptcha) بشكل خفي لحماية الموقع من السبام
window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
    'size': 'invisible'
});

let confirmationResult;
let currentPhoneNumber = "";

// --- وظيفة إرسال الكود للموبايل ---
function sendOTP() {
    const phoneNumber = document.getElementById('phone-number').value;
    const appVerifier = window.recaptchaVerifier;

    auth.signInWithPhoneNumber(phoneNumber, appVerifier)
        .then((result) => {
            confirmationResult = result;
            // إظهار خانة إدخال الكود بعد نجاح الإرسال
            document.getElementById('otp-section').classList.remove('hidden');
            document.getElementById('send-otp-btn').innerText = "تم إرسال الكود ✅";
            alert("وصلك كود برسالة SMS، اكتبه في الخانة بالأسفل");
        }).catch((error) => {
            alert("خطأ في الإرسال: " + error.message);
        });
}

// --- وظيفة التأكد من الكود المكتوب ودخول الدردشة ---
function verifyOTP() {
    const code = document.getElementById('verification-code').value;
    confirmationResult.confirm(code).then((result) => {
        currentPhoneNumber = result.user.phoneNumber;
        
        // إخفاء شاشة تسجيل الدخول وإظهار واجهة الدردشة
        document.getElementById('login-screen').classList.add('animate__fadeOut');
        setTimeout(() => {
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('main-chat').classList.remove('hidden');
            document.getElementById('user-status').innerText = "متصل برقم: " + currentPhoneNumber;
        }, 500);

        loadMessages(); // البدء باستقبال الرسائل من السيرفر
    }).catch((error) => {
        alert("الكود خطأ أو انتهت صلاحيته، حاول مرة ثانية.");
    });
}

// --- وظيفة إرسال الرسائل ---
function sendMessage() {
    const msgInput = document.getElementById('msg-input');
    const text = msgInput.value.trim();

    if (text !== "" && currentPhoneNumber !== "") {
        // دفع الرسالة لقاعدة البيانات مع الرقم والوقت
        db.ref('messages').push({
            phone: currentPhoneNumber,
            message: text,
            timestamp: Date.now()
        });
        msgInput.value = ""; // تفريغ حقل الكتابة بعد الإرسال
    }
}

// --- وظيفة عرض الرسائل فور وصولها ---
function loadMessages() {
    const chatWindow = document.getElementById('chat-window');
    
    // الاستماع لأي رسالة جديدة تضاف للسيرفر وعرضها فوراً
    db.ref('messages').on('child_added', (snapshot) => {
        const data = snapshot.val();
        const isMe = data.phone === currentPhoneNumber;
        
        // تحديد اتجاه الرسالة (يمين إذا كنت أنا المرسل، يسار إذا كان صديقي)
        const align = isMe ? 'justify-end' : 'justify-start';
        const bgColor = isMe ? 'bg-blue-100' : 'bg-white';
        const rounded = isMe ? 'rounded-tr-none' : 'rounded-tl-none';

        const msgHTML = `
            <div class="flex ${align} animate__animated animate__fadeInUp">
                <div class="${bgColor} p-3 rounded-2xl ${rounded} shadow-sm max-w-[85%] text-sm">
                    ${!isMe ? `<p class="text-blue-600 font-bold text-[10px] mb-1">${data.phone}</p>` : ''}
                    <p class="text-gray-800">${data.message}</p>
                    <p class="text-[8px] text-gray-400 text-left mt-1">
                        ${new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
            </div>
        `;

        chatWindow.innerHTML += msgHTML;
        chatWindow.scrollTop = chatWindow.scrollHeight; // النزول تلقائياً لآخر رسالة
    });
}

// تفعيل زر الـ Enter بالكيبورد للإرسال السريع
document.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});
