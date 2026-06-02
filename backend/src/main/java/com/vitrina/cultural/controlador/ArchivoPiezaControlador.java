package com.vitrina.cultural.controlador;

import com.vitrina.cultural.modelo.dto.ArchivoPiezaDTO;
import com.vitrina.cultural.servicio.ArchivoPiezaServicio;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ArchivoPiezaControlador {

    private final ArchivoPiezaServicio archivoServicio;

    public ArchivoPiezaControlador(ArchivoPiezaServicio archivoServicio) {
        this.archivoServicio = archivoServicio;
    }

    @PostMapping("/{piezaId}/archivos")
    public ArchivoPiezaDTO subirArchivo(
            @PathVariable Integer piezaId,
            @RequestParam("archivo") MultipartFile archivo) throws IOException {
        return archivoServicio.subirArchivo(piezaId, archivo);
    }

    @GetMapping("/{piezaId}/archivos")
    public List<ArchivoPiezaDTO> listarArchivos(@PathVariable Integer piezaId) {
        return archivoServicio.listarPorPieza(piezaId);
    }

    @GetMapping("/archivos/{id}")
    public ResponseEntity<Resource> descargarArchivo(@PathVariable Integer id) {
        // 1. Obtener la información del archivo desde tu servicio
        com.vitrina.cultural.modelo.entidad.ArchivoPieza archivo = archivoServicio.obtenerEntidadPorId(id);
        Resource recurso = archivoServicio.cargarComoRecurso(archivo.getRuta());

        // 2. Detectar el tipo de contenido dinámicamente según la extensión del archivo
        String contentType = "application/octet-stream";
        String nombreArchivo = archivo.getNombreArchivo().toLowerCase();

        if (nombreArchivo.endsWith(".glb")) {
            contentType = "model/gltf-binary"; // Mime Type estándar para objetos 3D binarios interactivas
        } else if (nombreArchivo.endsWith(".gltf")) {
            contentType = "model/gltf+json";
        } else if (nombreArchivo.endsWith(".png")) {
            contentType = "image/png";
        } else if (nombreArchivo.endsWith(".jpg") || nombreArchivo.endsWith(".jpeg")) {
            contentType = "image/jpeg";
        }

        // 3. Retornar la respuesta HTTP con las cabeceras adecuadas
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + recurso.getFilename() + "\"")
                .body(recurso);
    }

    @DeleteMapping("/archivos/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        archivoServicio.eliminarArchivo(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/archivos/{id}")
    public ArchivoPiezaDTO actualizarInfo(@PathVariable Integer id, @RequestBody String descripcion) {
        return archivoServicio.actualizarDescripcion(id, descripcion);
    }
}
