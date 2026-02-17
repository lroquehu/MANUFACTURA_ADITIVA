package com.vitrina.cultural.controlador;

import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.List;

public class IotRawHandler extends TextWebSocketHandler {
    // Lista de todos los dispositivos y webs conectados (ESP32 y HTML)
    private static final List<WebSocketSession> sesiones = new CopyOnWriteArrayList<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sesiones.add(session);
        System.out.println("Nueva conexión detectada: " + session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        System.out.println("Mensaje recibido: " + message.getPayload());
        // Reenvía el mensaje a todos los demás (Broadcast)
        // Así el ESP32 recibe lo que manda el HTML y viceversa
        for (WebSocketSession s : sesiones) {
            if (s.isOpen()) {
                s.sendMessage(message);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, org.springframework.web.socket.CloseStatus status) {
        sesiones.remove(session);
    }
}