package com.vitrina.cultural.configuracion;

import com.vitrina.cultural.controlador.IotRawHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket // IMPORTANTE: Cambiamos EnableWebSocketMessageBroker por esta
public class WebSocketConfig implements WebSocketConfigurer { // Aquí estaba el error

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // Registramos el handler para el ESP32 y el HTML
        // El endpoint será: ws://tu_ip:8080/ws-raw
        registry.addHandler(new IotRawHandler(), "/ws-raw")
                .setAllowedOrigins("http://sv-goikpbgm4ddbf3z6hjvx.cloud.elastika.pe",
                        "https://sv-goikpbgm4ddbf3z6hjvx.cloud.elastika.pe",
                        "*"); // Permite conexiones desde cualquier IP (importante para Tacna)
    }
}
