export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).send("Quantum 7 VIP activo");
  }

  const TOKEN = process.env.BOT_TOKEN;
  const ADMIN_ID = process.env.ADMIN_ID;
  const VIP_CHAT_ID = process.env.VIP_CHAT_ID;

  if (!TOKEN || !ADMIN_ID || !VIP_CHAT_ID) {
    return res.status(500).send("Faltan variables de entorno");
  }

  const api = `https://api.telegram.org/bot${TOKEN}`;

  async function telegram(method, body) {
    const r = await fetch(`${api}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return r.json();
  }

  let update = req.body;
  if (typeof update === "string") {
    try {
      update = JSON.parse(update);
    } catch {
      return res.status(200).send("ok");
    }
  }

  if (!update || typeof update !== "object") {
    return res.status(200).send("ok");
  }

  try {
    if (update.message) {
      const msg = update.message;
      const chatId = msg.chat.id;

      // Ignora mensajes propios del admin en su chat privado
      if (String(chatId) === String(ADMIN_ID)) {
        return res.status(200).send("ok");
      }

      if (msg.text?.startsWith("/start")) {
        await telegram("sendMessage", {
          chat_id: chatId,
          text:
            "🏀 ¡Bienvenido a Quantum 7 VIP!\n\n" +
            "Para solicitar acceso, consulta primero los requisitos y enlaces oficiales en nuestro canal público:\n" +
            "https://t.me/NBA_Quantum7\n\n" +
            "Cuando cumplas los requisitos, envía aquí tu captura de comprobación.\n\n" +
            "⚠️ Oculta contraseñas, documentos, saldos y datos financieros. Nunca envíes datos bancarios."
        });
        return res.status(200).send("ok");
      }

      if (msg.photo || msg.document) {
        await telegram("copyMessage", {
          chat_id: ADMIN_ID,
          from_chat_id: chatId,
          message_id: msg.message_id
        });

        const username = msg.from?.username ? `@${msg.from.username}` : "Sin username";
        const fullName = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || "Usuario";

        await telegram("sendMessage", {
          chat_id: ADMIN_ID,
          text: `📩 Nueva solicitud VIP\nNombre: ${fullName}\nUsuario: ${username}\nID: ${chatId}`,
          reply_markup: {
            inline_keyboard: [[
              { text: "✅ APROBAR", callback_data: `approve:${chatId}` },
              { text: "❌ RECHAZAR", callback_data: `reject:${chatId}` }
            ]]
          }
        });

        await telegram("sendMessage", {
          chat_id: chatId,
          text: "✅ Recibimos tu comprobante. Está pendiente de revisión."
        });
        return res.status(200).send("ok");
      }

      await telegram("sendMessage", {
        chat_id: chatId,
        text: "Para solicitar acceso, envía tu captura de comprobación (imagen o archivo)."
      });
      return res.status(200).send("ok");
    }

    if (update.callback_query) {
      const q = update.callback_query;

      if (String(q.from.id) !== String(ADMIN_ID)) {
        await telegram("answerCallbackQuery", {
          callback_query_id: q.id,
          text: "No autorizado"
        });
        return res.status(200).send("ok");
      }

      const [action, userId] = String(q.data || "").split(":");

      if (!action || !userId) {
        await telegram("answerCallbackQuery", {
          callback_query_id: q.id,
          text: "Datos inválidos"
        });
        return res.status(200).send("ok");
      }

      if (action === "approve") {
        const invite = await telegram("createChatInviteLink", {
          chat_id: VIP_CHAT_ID,
          member_limit: 1,
          expire_date: Math.floor(Date.now() / 1000) + 86400
        });

        if (invite.ok) {
          await telegram("sendMessage", {
            chat_id: userId,
            text:
              "🎉 ¡Solicitud aprobada!\n\n" +
              `Aquí tienes tu invitación personal al canal VIP:\n${invite.result.invite_link}\n\n` +
              "El enlace vence en 24 horas y es de un solo uso."
          });

          if (q.message) {
            await telegram("editMessageText", {
              chat_id: q.message.chat.id,
              message_id: q.message.message_id,
              text: `${q.message.text}\n\n✅ APROBADO`
            });
          }

          await telegram("answerCallbackQuery", {
            callback_query_id: q.id,
            text: "Acceso aprobado"
          });
        } else {
          await telegram("answerCallbackQuery", {
            callback_query_id: q.id,
            text: `Error VIP: ${invite.description || "Revisa permisos del bot"}`,
            show_alert: true
          });
        }
        return res.status(200).send("ok");
      }

      if (action === "reject") {
        await telegram("sendMessage", {
          chat_id: userId,
          text: "Tu solicitud no fue aprobada. Si crees que hubo un error, comunícate con la administración de Quantum 7."
        });

        if (q.message) {
          await telegram("editMessageText", {
            chat_id: q.message.chat.id,
            message_id: q.message.message_id,
            text: `${q.message.text}\n\n❌ RECHAZADO`
          });
        }

        await telegram("answerCallbackQuery", {
          callback_query_id: q.id,
          text: "Solicitud rechazada"
        });
        return res.status(200).send("ok");
      }
    }
  } catch (error) {
    console.error("Error en webhook:", error);
  }

  return res.status(200).send("ok");
}
