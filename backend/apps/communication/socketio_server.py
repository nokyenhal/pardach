# apps/communication/socketio_server.py
import os
import jwt
import socketio
from django.conf import settings
from django.contrib.auth import get_user_model
from django.utils import timezone
from asgiref.sync import sync_to_async
from .models import Conversation, Participant, Message, MessageStatus

User = get_user_model()

# Redis manager برای مقیاس‌پذیری multi-worker (اختیاری)
# mgr = socketio.AsyncRedisManager(settings.REDIS_URL) if hasattr(settings, "REDIS_URL") else None
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins="*",
    # client_manager=mgr,
)

connected_users = {}  # user_id -> set of sids (presence ساده)

async def get_user_from_token(token: str):
    """
    این تابع را با منطق واقعی JWT/سشن خودتان جایگزین کنید.
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        uid = payload.get("user_id")
        user = await sync_to_async(User.objects.get)(id=uid)
        return user
    except Exception:
        return None

@sio.event
async def connect(sid, environ, auth):
    token = (auth or {}).get("token")
    user = await get_user_from_token(token) if token else None
    if not user:
        return False  # رد اتصال
    sio.save_session(sid, {"user_id": user.id})
    connected_users.setdefault(user.id, set()).add(sid)
    # اعلام حضور
    await sio.emit("presence", {"user_id": user.id, "online": True}, namespace="/chat")

@sio.event
async def disconnect(sid):
    sess = sio.get_session(sid)
    if not sess: 
        return
    uid = sess.get("user_id")
    if uid in connected_users:
        connected_users[uid].discard(sid)
        if not connected_users[uid]:
            del connected_users[uid]
            await sio.emit("presence", {"user_id": uid, "online": False}, namespace="/chat")

@sio.on("join", namespace="/chat")
async def join(sid, data):
    sess = sio.get_session(sid); uid = sess["user_id"]
    conv_id = int(data.get("conversation"))
    # مجوز: کاربر باید Participant باشد
    is_participant = await sync_to_async(Participant.objects.filter(conversation_id=conv_id, user_id=uid).exists)()
    if not is_participant:
        return
    await sio.enter_room(sid, f"conv:{conv_id}", namespace="/chat")
    await sio.emit("joined", {"conversation": conv_id, "user_id": uid}, room=f"conv:{conv_id}", namespace="/chat")

@sio.on("leave", namespace="/chat")
async def leave(sid, data):
    conv_id = int(data.get("conversation"))
    await sio.leave_room(sid, f"conv:{conv_id}", namespace="/chat")

@sio.on("typing", namespace="/chat")
async def typing(sid, data):
    conv_id = int(data.get("conversation"))
    await sio.emit("typing", {"conversation": conv_id, "sid": sid}, room=f"conv:{conv_id}", skip_sid=sid, namespace="/chat")

@sio.on("send_message", namespace="/chat")
async def send_message(sid, data):
    """
    data: {conversation, body, client_msg_id, reply_to}
    """
    sess = sio.get_session(sid); uid = sess["user_id"]
    conv_id = int(data.get("conversation"))
    body = (data.get("body") or "").strip()
    client_msg_id = (data.get("client_msg_id") or "")[:64]
    reply_to = data.get("reply_to")

    # مجوز مشارکت
    is_participant = await sync_to_async(Participant.objects.filter(conversation_id=conv_id, user_id=uid).exists)()
    if not is_participant or not body:
        return

    # ذخیره پیام
    msg = await sync_to_async(Message.objects.create)(
        conversation_id=conv_id, sender_id=uid, body=body, client_msg_id=client_msg_id
    )
    # وضعیت تحویل برای دیگران
    async def _mkstatus():
        qs = Participant.objects.filter(conversation_id=conv_id).exclude(user_id=uid).values_list("user_id", flat=True)
        for other_uid in qs:
            MessageStatus.objects.get_or_create(message_id=msg.id, user_id=other_uid)
    await sync_to_async(_mkstatus)()

    payload = {
        "id": msg.id,
        "client_msg_id": msg.client_msg_id,
        "body": msg.body,
        "sender": {"id": uid},
        "created_at": msg.created_at.isoformat(),
    }
    await sio.emit("new_message", {"conversation": conv_id, "message": payload}, room=f"conv:{conv_id}", namespace="/chat")

@sio.on("read", namespace="/chat")
async def read(sid, data):
    """
    data: {conversation, message_id}
    """
    sess = sio.get_session(sid); uid = sess["user_id"]
    conv_id = int(data.get("conversation")); msg_id = int(data.get("message_id"))
    # بروزرسانی read_at
    await sync_to_async(MessageStatus.objects.filter(message__conversation_id=conv_id, user_id=uid, message_id__lte=msg_id, read_at__isnull=True).update)(read_at=timezone.now())
    await sio.emit("read_receipt", {"conversation": conv_id, "user_id": uid, "upto": msg_id}, room=f"conv:{conv_id}", namespace="/chat")
