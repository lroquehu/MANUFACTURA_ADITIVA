package com.vitrina.cultural.controlador;

//import org.springframework.messaging.handler.annotation.MessageMapping;
//import org.springframework.messaging.handler.annotation.SendTo;
//import org.springframework.messaging.simp.SimpMessagingTemplate;
//import org.springframework.stereotype.Controller;
//import org.springframework.web.bind.annotation.RequestBody;

//import java.util.Map;

//@Controller
public class IotControlador {

    //private final SimpMessagingTemplate messagingTemplate;

    //public IotControlador(SimpMessagingTemplate messagingTemplate) {
    //    this.messagingTemplate = messagingTemplate;
    //}

    // recibe la notificacion de toque desde el esp32
    //@MessageMapping("/dispositivo/toque")
    //@SendTo("/topic/notificaciones")
    //public Map<String, Object> notificarToque(Map<String, Object> payload) {
        // payload contiene el id de la pieza y la accion
        // el servidor lo reenvia a angular automaticamente
    //    return payload;
    //}

    // envia comandos desde la web al esp32
    //@MessageMapping("/dispositivo/comando")
    //public void enviarComando(Map<String, Object> comando) {
    //    // envia el comando al topico especifico del dispositivo
    //    String piezaId = comando.get("piezaId").toString();
    //    messagingTemplate.convertAndSend("/topic/pieza/" + piezaId, comando);
    //}

    // este metodo recibe la orden desde angular y la envia al esp32
    //@MessageMapping("/motor/control")
    //public void controlarMotor(Map<String, Object> comando) {
        //String piezaId = comando.get("piezaId").toString();
        // el comando incluira "accion": "START" o "STOP"
        //messagingTemplate.convertAndSend("/topic/pieza/" + piezaId, comando);
    //}
}