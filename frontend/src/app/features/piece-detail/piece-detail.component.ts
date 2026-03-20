import { Component, inject, signal, OnInit, PLATFORM_ID, CUSTOM_ELEMENTS_SCHEMA, effect, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common'; 
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_CONFIG } from '../../core/services/api.config';
import { IotService } from '../../core/services/iot.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-piece-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './piece-detail.component.html',
  styleUrl: './piece-detail.component.css'
})
export class PieceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID); 
  private iotService = inject(IotService);
  private authService = inject(AuthService);
  
  @ViewChild('modelViewer') modelViewer?: ElementRef;

  piece = signal<any>(null);
  selectedFile = signal<any>(null);
  showDownloadMenu = signal(false);
  audioTracks = signal<{index: number, name: string}[]>([]); // NUEVO: Lista dinámica de pistas
  selectedTrack = signal<string>(''); // NUEVO: Pista seleccionada en el dropdown
  isConverting = signal(false);
  volume = signal(15); // Volumen inicial (0-30)
  showAudioControls = signal(false); // NUEVO: Controla visibilidad basada en config
  isAudioPlaying = signal(false); // Estado para alternar botón de Play/Pause visualmente
  showMotorControls = signal(false); // NUEVO: Controla visibilidad de motor
  motorSpeed = signal(200); // Velocidad inicial motor
  isMotorRunning = signal(false); // Estado de ejecución del motor para botón unificado
  motorDirection = signal('CW'); // Estado para sentido de giro (Horario por defecto)
  isRefreshingTracks = signal(false); // Estado para animación de carga
  imageLoadError = signal(false); // NUEVO: Estado de error de imagen
  
  // NUEVO: Escala del modelo 3D para corregir tamaño "gigante" en AR.
  // '0.05 0.05 0.05' reduce el modelo al 5% de su tamaño original.
  // Si sigue muy grande o muy pequeño, puedes ajustar este número (ej: 0.01 o 0.1).
  modelScale = signal('0.05 0.05 0.05');
  
  // Estados para el zoom y movimiento de imagen
  zoom = signal(1);
  position = signal({ x: 0, y: 0 });
  isDragging = false;
  private volumeTimer: any; // Timer para controlar el envío de datos
  private speedTimer: any; // Timer para debounce de velocidad
  startMousePos = { x: 0, y: 0 };
  private lastAudioToggle = 0; // NUEVO: Evita doble pulsación por el eco del WebSocket

  constructor() {
    // Efecto reactivo: Si tocan OTRA pieza física, navegamos a ella automáticamente
    effect(() => {
      const id = this.iotService.ultimoToque();
      
      // LÓGICA EXHIBICIÓN: Solo navegar si estamos en el navegador y el modo está activo
      if (isPlatformBrowser(this.platformId)) {
        const isExhibition = localStorage.getItem('exhibition_mode') === 'true';
        
        if (isExhibition && id && (!this.piece() || id !== this.piece().id)) {
          console.log('🔄 [Exhibición] Navegando a pieza:', id);
          this.router.navigate(['/pieza', id]);
        }
      }
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Suscribirse a los cambios de parámetros para recargar al navegar
      this.route.paramMap.subscribe(params => {
        const id = params.get('id');
        if (id) {
          window.scrollTo(0, 0);
          this.loadPiece(id);
        }
      });

      // Verificar permisos: Usuario Logueado + Configuración de Audio Activada
      const isLoggedIn = this.authService.isAuthenticated();
      const audioEnabled = localStorage.getItem('audio_mode') === 'true';
      const motorEnabled = localStorage.getItem('motor_mode') === 'true';
      
      this.showAudioControls.set(isLoggedIn && audioEnabled);
      this.showMotorControls.set(isLoggedIn && motorEnabled);

      // NUEVO: Escuchar mensajes del WebSocket (asumiendo que IotService expone 'messages$' u observable similar)
      if (this.iotService.messages$) {
        console.log('🔌 Conectado al flujo de mensajes IoT.');
        this.iotService.messages$.subscribe((msg: any) => {
          // Normalizar datos: intentar parsear si viene como string o evento raw
          let data = msg;
          if (msg && typeof msg === 'string') {
             try { data = JSON.parse(msg); } catch(e) { /* ignorar si no es json */ }
          } else if (msg?.data && typeof msg.data === 'string') {
             try { data = JSON.parse(msg.data); } catch(e) { /* ignorar */ }
          }

          // Lógica copiada del HTML: si es AUDIO_COUNT, poblamos la lista
          if (data && data.tipo === 'AUDIO_COUNT' && this.piece() && data.piezaId == this.piece().id) {
            console.log('📩 Recibido conteo de audios:', data.total);
            this.updateAudioTracks(data.total);
          }

          // NUEVO: Sincronizar volumen si cambia externamente (físico o desde otra web)
          // Aceptamos 'VOL_CHANGED' (evento del dispositivo) o 'SET_VOL' (eco del servidor)
          if (data && (data.tipo === 'VOL_CHANGED' || data.accion === 'SET_VOL' || data.accion === 'SET_VOLUME') && typeof data.valor === 'number') {
             this.volume.set(data.valor);
          }

          // NUEVO: Sincronizar velocidad motor si cambia externamente
          // Aceptamos 'SPEED_CHANGED' (evento dispositivo) o 'SET_SPEED' (eco servidor)
          if (data && (data.tipo === 'SPEED_CHANGED' || data.accion === 'SET_SPEED') && typeof data.valor === 'number') {
             this.motorSpeed.set(data.valor);
          }

          // NUEVO: Sincronizar estado de ejecución del motor
          if (data && (data.tipo === 'MOTOR_STARTED' || data.accion === 'START_MOTOR')) {
             this.isMotorRunning.set(true);
          }
          if (data && (data.tipo === 'MOTOR_STOPPED' || data.accion === 'STOP_MOTOR')) {
             this.isMotorRunning.set(false);
          }

          // NUEVO: Sincronizar sentido de giro
          if (data && (data.tipo === 'DIR_CHANGED' || data.accion === 'SET_DIR') && data.dir) {
             this.motorDirection.set(data.dir);
          }

          // NUEVO: Sincronizar estado de reproducción de audio
          if (data && (data.tipo === 'TRACK_PLAYING' || data.accion === 'PLAY_TRACK')) {
             this.isAudioPlaying.set(true);
             if (data.track) this.selectedTrack.set(data.track.toString()); // Sincroniza la lista desplegable
          }
          if (data && data.tipo === 'AUDIO_PLAYING') {
             this.isAudioPlaying.set(true);
          }
          if (data && data.tipo === 'AUDIO_PAUSED') {
             this.isAudioPlaying.set(false);
          }
          
          // NUEVO: Sincronizar alternancia de PLAY_PAUSE desde otros controles
          if (data && data.accion === 'PLAY_PAUSE') {
             // Si no fuimos nosotros los que hicimos click en el último medio segundo, alternamos
             if (Date.now() - this.lastAudioToggle > 500) {
                this.isAudioPlaying.update(v => !v);
             }
          }
        });
      } else {
        console.warn('⚠️ No se detectó un observable de mensajes (messages$) en IotService.');
      }
    }
  }

  loadPiece(id: string) {
    this.http.get<any>(`${API_CONFIG.baseUrl}/piezas/${id}`).subscribe({
      next: (data) => {
        console.log('📦 Datos de pieza recibidos:', data); // DEBUG: Verifica si aquí aparece el array 'pistas'
        this.piece.set(data);
        if (data.archivos && data.archivos.length > 0) {
          const initial = data.archivos.find((a: any) => a.es_modelo) || data.archivos[0];
          this.selectedFile.set(initial);
          this.imageLoadError.set(false);
        }
        // NUEVO: Pedir conteo de audios al cargar la pieza
        this.requestAudioCount();
      },
      error: (err) => console.error('Error cargando pieza:', err)
    });
  }

  selectFile(file: any) {
    this.selectedFile.set(file);
    this.imageLoadError.set(false);
    this.resetZoom();
  }

  resetZoom() {
    this.zoom.set(1);
    this.position.set({ x: 0, y: 0 });
  }

  resetCamera() {
    const viewer = this.modelViewer?.nativeElement as any;
    if (viewer) {
      // Restablece la cámara a la posición automática calculada por el modelo
      viewer.cameraOrbit = 'auto auto auto';
      viewer.fieldOfView = 'auto';
      viewer.jumpCameraToGoal();
    }
  }

  onWheel(event: WheelEvent) {
    if (this.selectedFile()?.es_modelo) return;
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.2 : 0.2;
    const newZoom = Math.min(Math.max(this.zoom() + delta, 1), 4);
    this.zoom.set(newZoom);
    if (newZoom === 1) this.position.set({ x: 0, y: 0 });
  }

  onMouseDown(event: MouseEvent) {
    if (this.zoom() <= 1 || this.selectedFile()?.es_modelo) return;
    this.isDragging = true;
    this.startMousePos = { x: event.clientX - this.position().x, y: event.clientY - this.position().y };
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;
    event.preventDefault();
    this.position.set({
      x: event.clientX - this.startMousePos.x,
      y: event.clientY - this.startMousePos.y
    });
  }

  onMouseUp() {
    this.isDragging = false;
  }

  toggleDownloadMenu() {
    this.showDownloadMenu.update(v => !v);
  }

  async downloadFormat(format: string) {
    // Obtener la URL del modelo actual (prioriza selección, sino el default de la pieza)
    const selected = this.selectedFile();
    const url = (selected && selected.es_modelo) ? selected.ruta_archivo : this.piece()?.modelo_url;
    
    if (!url) return;
    
    this.showDownloadMenu.set(false); // Cerrar menú
    const filename = this.piece()?.nombre || 'modelo_3d';

    if (format === 'glb') {
      this.triggerDownload(url, `${filename}.glb`);
      return;
    }

    // Lógica de Conversión (Requiere 'three' instalado)
    this.isConverting.set(true);

    try {
      // Importaciones dinámicas para no cargar Three.js hasta que sea necesario
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js');
      
      const loader = new GLTFLoader();

      // Configurar DRACOLoader para descomprimir modelos optimizados (común en web)
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
      loader.setDRACOLoader(dracoLoader);
      
      loader.load(url, async (gltf: any) => {
        const scene = gltf.scene;
        let blob: Blob | null = null;
        let finalFilename = `${filename}.${format}`;

        if (format === 'obj') {
          const { OBJExporter } = await import('three/examples/jsm/exporters/OBJExporter.js');
          const exporter = new OBJExporter();
          const result = exporter.parse(scene);
          blob = new Blob([result], { type: 'text/plain' });
        } 
        else if (format === 'stl') {
          const { STLExporter } = await import('three/examples/jsm/exporters/STLExporter.js');
          const exporter = new STLExporter();
          const result = exporter.parse(scene, { binary: true });
          blob = new Blob([result], { type: 'application/octet-stream' });
        }

        if (blob) {
          const blobUrl = URL.createObjectURL(blob);
          this.triggerDownload(blobUrl, finalFilename);
          URL.revokeObjectURL(blobUrl);
        }
        
        this.isConverting.set(false);
        dracoLoader.dispose();
      }, undefined, (error: any) => {
        console.error('Error cargando GLB para conversión:', error);
        this.isConverting.set(false);
        dracoLoader.dispose();
        alert('Error al procesar el archivo para conversión.');
      });

    } catch (error) {
      console.error('Error importando módulos de Three.js:', error);
      this.isConverting.set(false);
      alert('Error: Faltan librerías de conversión (three). Contacte al administrador.');
    }
  }

  activarAR() {
    const viewer = this.modelViewer?.nativeElement as any;
    
    if (!viewer) {
      const modelo = this.piece()?.archivos?.find((a: any) => a.es_modelo);
      if (modelo) {
        this.selectFile(modelo);
        alert('Vista 3D cargada. Por favor, presiona el botón de "Realidad Aumentada" nuevamente.');
        return;
      }
    }

    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      alert('Nota: La Realidad Aumentada requiere una conexión segura (HTTPS) para activar la cámara.');
      return; // Detenemos la ejecución si no es seguro
    }

    if (viewer) {
      // Usamos la propiedad nativa de model-viewer para saber si el cel es compatible
      if (viewer.canActivateAR) {
        try {
          viewer.activateAR();
        } catch (error) {
          console.error('Error al activar AR:', error);
          alert('No se pudo iniciar la cámara. Verifica que el navegador tenga permisos.');
        }
      } else {
        // El celular no es compatible. Mostramos un mensaje amable y no forzamos el error.
        alert('¡Ups! Parece que tu dispositivo actual no es compatible con la Realidad Aumentada. 😔\n\nPero no te preocupes, puedes seguir explorando la pieza en 3D directamente aquí en la pantalla.');
      }
    }
  }

  // Método para capturar errores de carga del modelo (útil para diagnóstico)
  onModelError(event: any) {
    console.error('Error en model-viewer:', event);
    // Solo mostramos alerta si es un error crítico de carga
    if (event.detail && event.detail.type === 'loadfailure') {
      alert('Error cargando el modelo 3D. Verifica tu conexión o el archivo.');
    }
  }

  triggerDownload(url: string, filename: string) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  onVolumeChange(event: Event) {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    this.volume.set(value); // Actualiza la UI visualmente al instante

    // Lógica "Debounce": Esperar a que el usuario deje de mover un poco
    // Si el usuario sigue moviendo antes de 100ms, cancelamos el envío anterior
    if (this.volumeTimer) clearTimeout(this.volumeTimer);

    this.volumeTimer = setTimeout(() => {
      this.controlarPieza('SET_VOLUME', value);
    }, 100); // 100ms de espera es imperceptible para el humano pero salva al ESP32
  }

  onMotorSpeedChange(event: Event) {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    this.motorSpeed.set(value);

    if (this.speedTimer) clearTimeout(this.speedTimer);
    this.speedTimer = setTimeout(() => {
      this.controlarPieza('SET_SPEED', value);
    }, 100);
  }

  controlarPieza(accion: string, valor?: number, extras?: any) {
    if (!this.piece()) return;
    
    const payload: any = {
      piezaId: this.piece().id,
      accion: accion,
      ...extras
    };

    // Si hay un valor (ej: volumen 0-100), lo agregamos al mensaje
    if (valor !== undefined) {
      payload.valor = valor;
    }
    
    this.iotService.sendMessage(payload);
  }

  toggleAudio() {
    this.lastAudioToggle = Date.now(); // Registramos la hora exacta de nuestro click
    this.controlarPieza('PLAY_PAUSE');
    this.isAudioPlaying.update(v => !v); // Invierte el estado visual (Play <-> Pause)
  }

  toggleMotor() {
    if (this.isMotorRunning()) {
      this.controlarPieza('STOP_MOTOR');
      this.isMotorRunning.set(false);
    } else {
      this.controlarPieza('START_MOTOR');
      this.isMotorRunning.set(true);
    }
  }

  setMotorDirection(dir: string) {
    this.motorDirection.set(dir);
    this.controlarPieza('SET_DIR', undefined, { dir });
  }

  handleImageError(event: any) {
    this.imageLoadError.set(true);
  }

  // NUEVO: Envía el comando para obtener la cantidad de audios
  requestAudioCount() {
    // Activamos la animación
    this.isRefreshingTracks.set(true);
    setTimeout(() => this.isRefreshingTracks.set(false), 1000); // Desactivar tras 1s para feedback visual
    console.log('📡 Solicitando conteo de audios...');
    this.controlarPieza('GET_AUDIO_COUNT');
  }

  // NUEVO: Genera la lista de pistas basada en el total reportado por el ESP32
  updateAudioTracks(total: number) {
    const tracks = [];
    for (let i = 1; i <= total; i++) {
      tracks.push({
        index: i,
        name: `Pista ${i}`
      });
    }
    this.audioTracks.set(tracks);

    // Si hay pistas, pre-seleccionar la primera para que no esté vacío
    if (tracks.length > 0 && this.selectedTrack() === '') {
      this.selectedTrack.set(tracks[0].index.toString());
    }

    console.log(`✅ Cargadas ${total} pistas de audio desde la SD.`);
  }

  onTrackSelectionChange(event: Event) {
    this.selectedTrack.set((event.target as HTMLSelectElement).value);
  }

  playSelectedTrack() {
    const trackNum = this.selectedTrack();
    if (trackNum) {
      this.controlarPieza('PLAY_TRACK', undefined, { track: parseInt(trackNum, 10) });
      this.isAudioPlaying.set(true); // Al reproducir una pista específica, marcamos como "Reproduciendo"
    }
  }

  // NUEVO: Método para compartir la pieza
  async compartirPieza() {
    if (!isPlatformBrowser(this.platformId)) return;

    const url = window.location.href;
    const title = this.piece()?.nombre || 'Pieza 3D';
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: `¡Mira esta pieza en 3D: ${title}!`,
          url: url
        });
      } catch (error) {
        console.log('Interacción de compartir cancelada o fallida:', error);
      }
    } else {
      navigator.clipboard.writeText(url).then(() => {
        alert('¡Enlace copiado al portapapeles!');
      }).catch(err => console.error('Error copiando:', err));
    }
  }
}