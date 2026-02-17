package com.vitrina.cultural.controlador;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Collections;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Controller
public class IotControlador {

    private final SimpMessagingTemplate messagingTemplate;
    
    // lista de ids que el sistema ya reconoce como activos
    private final Set<String> piezasConectadas = Collections.synchronizedSet(new HashSet<>());

    public IotControlador(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    // este metodo es la puerta de entrada. el backend "descubre" la pieza aqui.
    @MessageMapping("/dispositivo/toque")
    @SendTo("/topic/notificaciones")
    public Map<String, Object> notificarToque(Map<String, Object> payload) {
        String piezaId = payload.get("piezaId").toString();
        
        // verifica si es la primera vez que el servidor ve este id
        if (!piezasConectadas.contains(piezaId)) {
            piezasConectadas.add(piezaId);
            // añade un campo para que angular sepa que debe mostrar la pieza
            payload.put("estado_registro", "NUEVO_DISPOSITIVO_DETECTADO");
        }
        
        // reenvia el mensaje a la web para actualizar la lista en tiempo real
        return payload;
    }

    // comandos generales para el esp32
    @MessageMapping("/dispositivo/comando")
    public void enviarComando(Map<String, Object> comando) {
        String piezaId = comando.get("piezaId").toString();
        
        // solo enviamos si la pieza ha sido previamente tocada/registrada
        if (piezasConectadas.contains(piezaId)) {
            messagingTemplate.convertAndSend("/topic/pieza/" + piezaId, comando);
        }
    }

    // control especifico para el motor n20
    @MessageMapping("/motor/control")
    public void controlarMotor(Map<String, Object> comando) {
        String piezaId = comando.get("piezaId").toString();
        
        if (piezasConectadas.contains(piezaId)) {
            // el comando incluira "accion": "start" o "stop"
            messagingTemplate.convertAndSend("/topic/pieza/" + piezaId, comando);
        }
    }
}