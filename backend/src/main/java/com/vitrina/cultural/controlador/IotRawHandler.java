package com.vitrina.cultural.controlador;

import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.List;

public class IotRawHandler extends TextWebSocketHandler {
    // Lista de todos los dispositivos y webs conectados (ESP32 y HTML)
    private static final List<WebSocketSession> sesiones = new CopyOnWriteArrayList<>();
    private static final Set<Integer> piezasActivas = ConcurrentHashMap.newKeySet();
    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sesiones.add(session);
        System.out.println("Nueva conexión detectada: " + session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();

        // Si el mensaje contiene "TOUCH" y un "piezaId", lo registramos como activa
        if (payload.contains("TOUCH") && payload.contains("piezaId")) {
            // Ejemplo de lógica simple para extraer el ID sin librerías pesadas
            // En un caso real, usarías una librería JSON como Jackson
            piezasActivas.add(1); // Aquí registrarías el ID real extraído
        }

        // Reenvío de mensajes (Broadcast)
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