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
function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

      const fromId = msg.from?.id;
    const text = (msg.text || "").trim();

    if (String(fromId) === String(ADMIN_ID) && text === "/fijar") {
      const bienvenida =
        `<b>QUANTUM 7</b> ◈ <i>Bienvenido</i>\n\n` +
        `<blockquote>▸ Motor: <code>Posesión 23</code> · <code>ESPN</code>\n` +
        `▸ Enfoque: <code>Ritmo (pace) · EV pre-match</code>\n` +
        `▸ Acceso VIP: <code>@Quantum7AccesoBot</code></blockquote>\n\n` +
        `Análisis estadístico y lectura de líneas sin humo. Revisa <code>posesion23.poryfut.com</code> antes del salto.`;

      const sent = await telegram("sendMessage", {
        chat_id: "@NBA_Quantum7",
        text: bienvenida,
        parse_mode: "HTML",
        disable_web_page_preview: true
      });

      if (sent?.ok && sent.result?.message_id) {
        const pinned = await telegram("pinChatMessage", {
          chat_id: "@NBA_Quantum7",
          message_id: sent.result.message_id,
          disable_notification: true
        });

        await telegram("sendMessage", {
          chat_id: chatId,
          text: pinned?.ok
            ? `Fijado actualizado (<code>${sent.result.message_id}</code>) en <code>@NBA_Quantum7</code>.`
            : `Se envió el mensaje (<code>${sent.result.message_id}</code>), pero falló el pin: <code>${pinned?.description || "sin detalle"}</code>`,
          parse_mode: "HTML"
        });
      } else {
        await telegram("sendMessage", {
          chat_id: chatId,
          text: `Error al publicar el fijado: <code>${sent?.description || "sin detalle"}</code>`,
          parse_mode: "HTML"
        });
      }

      return res.status(200).json({ ok: true });
    }

      if (String(fromId) === String(ADMIN_ID) && /^\/nota(_vip)?(\s|$)/i.test(text)) {
      const isVip = /^\/nota_vip/i.test(text);
      const rawBody = text.replace(/^\/nota(_vip)?\s*/i, "").trim();

      if (!rawBody) {
        await telegram("sendMessage", {
          chat_id: chatId,
          text: "Uso: <code>/nota tu aviso aquí</code> o <code>/nota_vip tu aviso</code>",
          parse_mode: "HTML"
        });
        return res.status(200).json({ ok: true });
      }

      const [tituloRaw, ...resto] = rawBody.split("|");
      const titulo = escapeHtml((resto.length ? tituloRaw : "Aviso").trim() || "Aviso");
      const cuerpo = escapeHtml((resto.length ? resto.join("|") : rawBody).trim());

      const destino = isVip ? VIP_CHAT_ID : "@NBA_Quantum7";
      const etiqueta = isVip ? "VIP" : "Radar";

      const mensaje =
        `<b>QUANTUM 7</b> ◈ <i>${etiqueta}</i>\n\n` +
        `<blockquote>▸ <code>${titulo}</code>\n` +
        `${cuerpo}</blockquote>\n\n` +
        `Lectura pre-match en <code>posesion23.poryfut.com</code>.`;

      const sent = await telegram("sendMessage", {
        chat_id: destino,
        text: mensaje,
        parse_mode: "HTML",
        disable_web_page_preview: true
      });

      await telegram("sendMessage", {
        chat_id: chatId,
        text: sent?.ok
          ? `Nota publicada (<code>${sent.result.message_id}</code>) en <code>${destino}</code>.`
          : `Error al publicar nota: <code>${sent?.description || "sin detalle"}</code>`,
        parse_mode: "HTML"
      });

      return res.status(200).json({ ok: true });
    }
if (msg.text?.startsWith("/start")) {
  await telegram("sendMessage", {
    chat_id: chatId,
    text:
      "🏀 ¡BIENVENIDO A QUANTUM 7 VIP!\n\n" +
      "La inteligencia deportiva comienza con buenas decisiones.\n\n" +
      "🏆 Explora nuestras casas patrocinadoras en Pory Fut, conoce sus plataformas, compara sus condiciones y elige dónde deseas registrarte.\n\n" +
      "🔐 Después podrás enviar tu comprobante aquí mismo para solicitar la revisión de tu acceso VIP.\n\n" +
      "⚠️ Oculta contraseñas, saldos y datos bancarios.\n" +
      "🔞 Exclusivo para mayores de 18 años. Las apuestas implican riesgos y no garantizan ganancias.",
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "🌐 EXPLORAR CASAS PATROCINADORAS",
            url: "https://poryfut.com"
          }
        ]
      ]
    }
  });

  return res.status(200).send("ok");
}


    if (String(chatId) === String(ADMIN_ID)) {
  await telegram("sendMessage", {
    chat_id: chatId,
    text: "🛠 ADMINISTRADOR QUANTUM 7\n\n¡Bot activo! Puedes usar /start para ver el mensaje de bienvenida."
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
          text: "✅ Captura recibida. Te avisamos aquí mismo en cuanto quede aprobada."
        });
        return res.status(200).send("ok");
      }

      await telegram("sendMessage", {
        chat_id: chatId,
        text: "Envía aquí tu captura de comprobación para revisar tu acceso al VIP."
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
              "🎉 ¡Acceso VIP aprobado!\n\n" +
              `Entra aquí:\n${invite.result.invite_link}\n\n` +
              "Es de un solo uso y vence en 24 horas."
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
            text: "Acceso enviado"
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
          text: "Tu captura no cumplió con los requisitos para el VIP. Si gustas, envía una nueva comprobación aquí."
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
          text: "Rechazada"
        });
        return res.status(200).send("ok");
      }
    }
  } catch (error) {
    console.error("Error en webhook:", error);
  }

  return res.status(200).send("ok");
}
