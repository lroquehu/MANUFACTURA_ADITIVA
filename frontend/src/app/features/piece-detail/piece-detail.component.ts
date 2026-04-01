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
  @ViewChild('arModelViewer') arModelViewer?: ElementRef;

  piece = signal<any>(null);
  selectedFile = signal<any>(null);
  showDownloadMenu = signal(false);
  audioTracks = signal<{index: number, name: string}[]>([]);
  selectedTrack = signal<string>('');
  isConverting = signal(false);
  volume = signal(15);
  showAudioControls = signal(false);
  isAudioPlaying = signal(false);
  showMotorControls = signal(false);
  motorSpeed = signal(200);
  isMotorRunning = signal(false);
  motorDirection = signal('CW');
  isRefreshingTracks = signal(false);
  imageLoadError = signal(false);
  modelScale = signal('0.05 0.05 0.05');

  // ── AR ────────────────────────────────────────────────────────────────────
  /** 'none' | 'native' | 'pseudo' */
  arMode = signal<'none' | 'native' | 'pseudo'>('none');
  /** true mientras el overlay de pseudo-AR está visible */
  arOverlayActive = signal(false);
  /** true si el dispositivo soporta AR nativo (ARCore / QuickLook) */
  arNativeSupported = signal<boolean | null>(null);

  private cameraStream: MediaStream | null = null;
  private orientationHandler: ((e: DeviceOrientationEvent) => void) | null = null;
  // ─────────────────────────────────────────────────────────────────────────

  // Estados para el zoom y movimiento de imagen
  zoom = signal(1);
  position = signal({ x: 0, y: 0 });
  isDragging = false;
  private volumeTimer: any;
  private speedTimer: any;
  startMousePos = { x: 0, y: 0 };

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
          if (data && (data.tipo === 'AUDIO_PLAYING' || data.accion === 'PLAY_AUDIO')) {
             this.isAudioPlaying.set(true);
          }
          if (data && (data.tipo === 'AUDIO_PAUSED' || data.accion === 'PAUSE_AUDIO')) {
             this.isAudioPlaying.set(false);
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

        // NUEVO: Registrar vista de la pieza automáticamente
        this.registrarVista(id);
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

  // NUEVO: Registrar vista en la base de datos
  registrarVista(id: string) {
    this.http.post(`${API_CONFIG.baseUrl}/piezas/${id}/vista`, {}).subscribe({
      next: () => console.log('👀 +1 Vista registrada'),
      error: (err) => console.error('Error registrando vista', err)
    });
  }

  // NUEVO: Registrar descarga en la base de datos
  registrarDescarga() {
    const id = this.piece()?.id;
    if (!id) return;
    this.http.post(`${API_CONFIG.baseUrl}/piezas/${id}/descarga`, {}).subscribe({
      error: (err) => console.error('Error registrando descarga', err)
    });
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
      this.registrarDescarga(); // <--- Registramos la descarga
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
          this.registrarDescarga(); // <--- Registramos la descarga también en conversiones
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

  // ── AR: punto de entrada ─────────────────────────────────────────────────
  async activarAR() {
    if (!isPlatformBrowser(this.platformId)) return;

    // 1. Asegurarse de que hay un modelo 3D seleccionado
    if (!this.selectedFile()?.es_modelo) {
      const modelo = this.piece()?.archivos?.find((a: any) => a.es_modelo);
      if (!modelo) {
        alert('Esta pieza no tiene modelo 3D disponible para AR.');
        return;
      }
      this.selectFile(modelo);
      // Esperar a que model-viewer se monte en el DOM
      await new Promise(r => setTimeout(r, 600));
    }

    // 2. HTTPS requerido (salvo localhost)
    if (
      location.protocol !== 'https:' &&
      location.hostname !== 'localhost' &&
      location.hostname !== '127.0.0.1'
    ) {
      alert('La Realidad Aumentada requiere una conexión segura (HTTPS).');
      return;
    }

    const viewer = this.modelViewer?.nativeElement as any;

    // 3. ¿Soporta AR nativo? (ARCore en Android, QuickLook en iOS)
    if (viewer?.canActivateAR) {
      try {
        this.arMode.set('native');
        this.arNativeSupported.set(true);
        viewer.activateAR();
      } catch (err) {
        console.warn('[AR] Fallo en AR nativo, intentando pseudo-AR:', err);
        this.iniciarPseudoAR();
      }
    } else {
      // Dispositivo sin ARCore (Poco, Xiaomi sin certificación, etc.)
      this.arNativeSupported.set(false);
      this.iniciarPseudoAR();
    }
  }

  // ── AR: modo cámara (pseudo-AR sin ARCore) ───────────────────────────────
  async iniciarPseudoAR() {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert('Tu navegador no permite acceder a la cámara. Prueba con Chrome o Safari actualizados.');
      return;
    }

    // Pedir permiso de orientación en iOS 13+ (requiere interacción del usuario)
    if (
      typeof (DeviceOrientationEvent as any).requestPermission === 'function'
    ) {
      try {
        const perm = await (DeviceOrientationEvent as any).requestPermission();
        if (perm !== 'granted') {
          console.warn('[AR] Permiso de orientación denegado en iOS');
        }
      } catch (e) {
        console.warn('[AR] requestPermission falló:', e);
      }
    }

    try {
      // Cámara trasera con la mayor resolución disponible
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      this.arMode.set('pseudo');
      this.arOverlayActive.set(true);

      // Conectar stream al <video> después de que el DOM se actualice
      setTimeout(() => {
        const video = document.getElementById('ar-camera-feed') as HTMLVideoElement;
        if (video) {
          video.srcObject = this.cameraStream;
          video.play().catch(e => console.warn('[AR] Video play falló:', e));
        }

        // Giroscopio → rotar modelo
        if ('DeviceOrientationEvent' in window) {
          this.orientationHandler = (e: DeviceOrientationEvent) =>
            this.handleAROrientation(e);
          window.addEventListener('deviceorientation', this.orientationHandler, true);
        }
      }, 150);

    } catch (err: any) {
      const msg =
        err?.name === 'NotAllowedError'
          ? 'Permiso de cámara denegado. Actívalo en la configuración del navegador.'
          : `No se pudo acceder a la cámara: ${err?.message ?? err}`;
      alert(msg);
    }
  }

  // ── AR: giroscopio — solo se usa para orientación inicial, no sobreescribe el touch
  handleAROrientation(event: DeviceOrientationEvent) {
    // El giroscopio peleaba con camera-controls al sobreescribir cameraOrbit
    // continuamente. Se deja solo para la posición inicial y luego se desconecta,
    // para que el usuario pueda controlar el modelo con el dedo libremente.
    const arViewer = document.getElementById('ar-model-viewer') as any;
    if (!arViewer || this._arOrientationSet) return;

    const alpha = event.alpha ?? 0;
    const beta  = event.beta  ?? 45;
    const phi   = Math.max(5, Math.min(175, 90 - beta));

    arViewer.cameraOrbit = `${alpha}deg ${phi}deg 2.5m`;
    this._arOrientationSet = true; // Solo aplicar una vez como posición inicial
  }
  private _arOrientationSet = false;

  // ── AR: cerrar overlay y liberar recursos ─────────────────────────────────
  cerrarAR() {
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(t => t.stop());
      this.cameraStream = null;
    }
    if (this.orientationHandler) {
      window.removeEventListener('deviceorientation', this.orientationHandler, true);
      this.orientationHandler = null;
    }
    this._arOrientationSet = false;
    this.arOverlayActive.set(false);
    this.arMode.set('none');
  }
  // ─────────────────────────────────────────────────────────────────────────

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
    if (this.isAudioPlaying()) {
      this.controlarPieza('PAUSE_AUDIO');
      this.isAudioPlaying.set(false);
    } else {
      this.controlarPieza('PLAY_AUDIO');
      this.isAudioPlaying.set(true);
    }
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