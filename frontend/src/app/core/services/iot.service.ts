import { Injectable, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class IotService {
  private platformId = inject(PLATFORM_ID);
  private socket: WebSocket | null = null;
  
  // Señal que guarda el ID de la última pieza tocada
  public ultimoToque = signal<number | null>(null);

  connect() {
    // Solo nos conectamos si estamos en el navegador (no en el servidor)
    if (!isPlatformBrowser(this.platformId)) return;

    // Conexión directa a la IP y puerto que confirmaste que funcionan
    const wsUrl = 'wss://sv-nxl3qqrnhdueldczgte4.cloud.elastika.pe/ws-raw';

    console.log('🔌 Intentando conectar IoT a:', wsUrl);
    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      console.log('✅ Conectado al Sensor IoT');
    };

    this.socket.onmessage = (event) => {
      try {
        // Parseamos el mensaje como JSON
        // Esperamos: { "piezaId": 23, "accion": "PLAY_PAUSE" }
        const data = JSON.parse(event.data);
        
        // FIX: Ignoramos el comando TOUCH_RAW para evitar redirecciones constantes por spam del sensor
        // Verificamos tanto 'accion' como 'tipo' ya que el ESP envía 'tipo'
        if (data.accion === 'TOUCH_RAW' || data.tipo === 'TOUCH_RAW') return;

        if (data && data.piezaId) {
          const id = Number(data.piezaId);

          if (!isNaN(id)) {
            console.log('👆 ¡Pieza tocada detectada! ID:', id);
            this.ultimoToque.set(id);

            // Reseteamos la señal para permitir volver a tocar la misma pieza
            setTimeout(() => this.ultimoToque.set(null), 1000);
          }
        }
      } catch (e) {
        console.error('Error procesando mensaje IoT:', e, 'Data:', event.data);
      }
    };

    this.socket.onclose = () => {
      console.log('❌ Desconectado del IoT. Reintentando en 5s...');
      setTimeout(() => this.connect(), 5000);
    };
  }

  sendMessage(msg: any) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(msg));
      console.log('📤 Mensaje enviado:', msg);
    } else {
      console.warn('⚠️ No hay conexión WebSocket para enviar mensaje.');
    }
  }
}
